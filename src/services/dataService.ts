import {
  INITIAL_MOCK_ALERTS,
  INITIAL_MOCK_CHAT,
  INITIAL_MOCK_DOGS,
  INITIAL_MOCK_FOSTERS,
  INITIAL_MOCK_SPONSORSHIPS,
  INITIAL_MOCK_VET_OFFERS,
  MOCK_VETS,
} from '../data/mockData';
import type {
  AlertResolutionStatus,
  BehavioralTier,
  CaptureAlert,
  ChatMessage,
  DogPassport,
  DogStatus,
  FenceSecurity,
  PublicFosterHost,
  Result,
  SponsorshipNeed,
  VetCategory,
  VetEligibility,
  VetEntry,
  VetOffer,
  VetOfferType,
  WatchZone,
} from '../types/domain';
import { validateCommunityPostUrl } from '../utils/videoLinks';
import { jitterCoordinates } from '../utils/geo';
import {
  getAlertCooldownRemainingMs,
  getHashedSessionId,
  recordAlertPosted,
} from '../utils/session';
import { isMockMode, supabase } from './supabaseClient';

const STORAGE_KEYS = {
  dogs: 'safepaws_mock_dogs_v1',
  alerts: 'safepaws_mock_alerts_v1',
  respondedAlerts: 'safepaws_responded_alerts_v1',
  watchZones: 'safepaws_watch_zones_v1',
  fosters: 'safepaws_mock_fosters_v1',
  sponsorships: 'safepaws_mock_sponsorships_v1',
  vetOffers: 'safepaws_mock_vet_offers_v1',
  reportedVetOffers: 'safepaws_reported_vet_offers_v1',
  chat: 'safepaws_mock_chat_v1',
  mockUser: 'safepaws_mock_user_v1',
};

export interface AuthUserSummary {
  id: string;
  email: string;
  displayName: string;
}

export async function getCurrentUser(): Promise<AuthUserSummary | null> {
  if (isMockMode() || !supabase) {
    return readJson<AuthUserSummary | null>(STORAGE_KEYS.mockUser, null);
  }
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  return {
    id: data.user.id,
    email: data.user.email ?? 'member@safepaws.ge',
    displayName:
      (data.user.user_metadata?.display_name as string | undefined) ??
      data.user.email?.split('@')[0] ??
      'Coordinator',
  };
}

export async function sendMagicLink(email: string): Promise<Result<string>> {
  const trimmed = email.trim();
  if (!trimmed || !trimmed.includes('@')) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }

  if (isMockMode() || !supabase) {
    const demoUser: AuthUserSummary = {
      id: 'demo-user-1',
      email: trimmed,
      displayName: trimmed.split('@')[0] || 'Coordinator',
    };
    writeJson(STORAGE_KEYS.mockUser, demoUser);
    return { ok: true, value: 'demo_signed_in' };
  }

  const { error } = await supabase.auth.signInWithOtp({
    email: trimmed,
    options: {
      emailRedirectTo: window.location.origin,
    },
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, value: 'magic_link_sent' };
}

export async function signOutUser(): Promise<void> {
  if (isMockMode() || !supabase) {
    try {
      localStorage.removeItem(STORAGE_KEYS.mockUser);
    } catch {
      // Ignore storage errors
    }
    return;
  }
  await supabase.auth.signOut();
}

export function subscribeAuthState(
  onChange: (user: AuthUserSummary | null) => void,
): () => void {
  if (isMockMode() || !supabase) {
    return () => undefined;
  }

  const { data } = supabase.auth.onAuthStateChange((_event, session) => {
    if (!session?.user) {
      onChange(null);
      return;
    }
    onChange({
      id: session.user.id,
      email: session.user.email ?? 'member@safepaws.ge',
      displayName:
        (session.user.user_metadata?.display_name as string | undefined) ??
        session.user.email?.split('@')[0] ??
        'Coordinator',
    });
  });

  return () => {
    data.subscription.unsubscribe();
  };
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

function readRespondedSet(): Set<string> {
  return new Set(readJson<string[]>(STORAGE_KEYS.respondedAlerts, []));
}

function markRespondedLocally(alertId: string): void {
  const set = readRespondedSet();
  set.add(alertId);
  writeJson(STORAGE_KEYS.respondedAlerts, Array.from(set));
}

export interface CreateAlertInput {
  lat: number;
  lng: number;
  witnessesNeeded: boolean;
  note: string;
  linkedDogId?: string;
  sourcePostUrl?: string;
}

export interface UpsertDogInput {
  id?: string;
  nameKa: string;
  nameEn: string;
  earTagId: string;
  microchipId?: string;
  distinctiveMarks?: string;
  vetClinicName?: string;
  sterilizationDate?: string;
  district: string;
  city: string;
  lat: number;
  lng: number;
  photos: string[];
  externalVideoUrl?: string;
  vaccinated: boolean;
  sterilized: boolean;
  needsMedicalCare: boolean;
  urgentRescue: boolean;
  behavioralTier: BehavioralTier;
  status: DogStatus;
  notesKa: string;
  notesEn: string;
}

export interface CreateFosterInput {
  displayName: string;
  city: string;
  neighborhood: string;
  lat: number;
  lng: number;
  capacityDogs: number;
  fenceSecurity: FenceSecurity;
  supportKa: string;
  supportEn: string;
}

// ---------- DOG PASSPORTS ----------

export async function listDogs(): Promise<DogPassport[]> {
  if (isMockMode() || !supabase) {
    return readJson<DogPassport[]>(STORAGE_KEYS.dogs, INITIAL_MOCK_DOGS);
  }

  // Always read from the privacy-preserving view (jittered ~450m coords, no owner_id)
  const { data, error } = await supabase
    .from('public_dogs_view')
    .select('*')
    .order('updated_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map((row) => ({
    id: String(row.id),
    name: {
      ka: String(row.name_ka ?? ''),
      en: String(row.name_en ?? ''),
    },
    earTagId: String(row.ear_tag_id ?? ''),
    microchipId: row.microchip_id ? String(row.microchip_id) : undefined,
    distinctiveMarks: row.distinctive_marks
      ? String(row.distinctive_marks)
      : undefined,
    vetClinicName: row.vet_clinic_name
      ? String(row.vet_clinic_name)
      : undefined,
    sterilizationDate: row.sterilization_date
      ? String(row.sterilization_date)
      : undefined,
    district: String(row.district ?? ''),
    city: String(row.city ?? 'Tbilisi'),
    lat: Number(row.lat),
    lng: Number(row.lng),
    photos: Array.isArray(row.photos) ? (row.photos as string[]) : [],
    externalVideoUrl: row.external_video_url
      ? String(row.external_video_url)
      : undefined,
    vaccinated: Boolean(row.vaccinated),
    sterilized: Boolean(row.sterilized),
    needsMedicalCare: Boolean(row.needs_medical_care),
    urgentRescue: Boolean(row.urgent_rescue),
    behavioralTier: row.behavioral_tier as BehavioralTier,
    status: row.status as DogStatus,
    notes: {
      ka: String(row.notes_ka ?? ''),
      en: String(row.notes_en ?? ''),
    },
    isApproxLocation: Boolean(row.is_approx_location),
    updatedAt: String(row.updated_at),
  }));
}

export async function upsertDog(
  input: UpsertDogInput,
): Promise<Result<DogPassport>> {
  const passport: DogPassport = {
    id: input.id ?? `dog-${Date.now()}`,
    name: { ka: input.nameKa.trim(), en: input.nameEn.trim() },
    earTagId: input.earTagId.trim(),
    microchipId: input.microchipId?.trim() || undefined,
    distinctiveMarks: input.distinctiveMarks?.trim() || undefined,
    vetClinicName: input.vetClinicName?.trim() || undefined,
    sterilizationDate: input.sterilizationDate?.trim() || undefined,
    district: input.district.trim(),
    city: input.city.trim() || 'Tbilisi',
    lat: input.lat,
    lng: input.lng,
    photos: input.photos.slice(0, 2),
    externalVideoUrl: input.externalVideoUrl?.trim() || undefined,
    vaccinated: input.vaccinated,
    sterilized: input.sterilized,
    needsMedicalCare: input.needsMedicalCare,
    urgentRescue: input.urgentRescue,
    behavioralTier: input.behavioralTier,
    status: input.status,
    notes: { ka: input.notesKa.trim(), en: input.notesEn.trim() },
    updatedAt: new Date().toISOString(),
  };

  if (isMockMode() || !supabase) {
    const current = await listDogs();
    const exists = current.some((d) => d.id === passport.id);
    const updated = exists
      ? current.map((d) => (d.id === passport.id ? passport : d))
      : [passport, ...current];
    writeJson(STORAGE_KEYS.dogs, updated);
    return { ok: true, value: passport };
  }

  const { data: userData } = await supabase.auth.getUser();

  const payload = {
    ...(input.id ? {} : { owner_id: userData.user?.id ?? null }),
    name_ka: passport.name.ka,
    name_en: passport.name.en,
    ear_tag_id: passport.earTagId,
    microchip_id: passport.microchipId ?? null,
    distinctive_marks: passport.distinctiveMarks ?? '',
    vet_clinic_name: passport.vetClinicName ?? null,
    sterilization_date: passport.sterilizationDate ?? null,
    district: passport.district,
    city: passport.city,
    lat: passport.lat,
    lng: passport.lng,
    photos: passport.photos,
    external_video_url: passport.externalVideoUrl ?? null,
    vaccinated: passport.vaccinated,
    sterilized: passport.sterilized,
    needs_medical_care: passport.needsMedicalCare,
    urgent_rescue: passport.urgentRescue,
    behavioral_tier: passport.behavioralTier,
    status: passport.status,
    notes_ka: passport.notes.ka,
    notes_en: passport.notes.en,
    updated_at: passport.updatedAt,
  };

  if (!input.id) {
    const { data: createdId, error } = await supabase.rpc(
      'register_dog_passport',
      {
        p_name_ka: passport.name.ka,
        p_name_en: passport.name.en,
        p_ear_tag_id: passport.earTagId,
        p_microchip_id: passport.microchipId ?? null,
        p_distinctive_marks: passport.distinctiveMarks ?? '',
        p_vet_clinic_name: passport.vetClinicName ?? null,
        p_sterilization_date: passport.sterilizationDate ?? null,
        p_district: passport.district,
        p_city: passport.city,
        p_lat: passport.lat,
        p_lng: passport.lng,
        p_photos: passport.photos,
        p_external_video_url: passport.externalVideoUrl ?? null,
        p_vaccinated: passport.vaccinated,
        p_sterilized: passport.sterilized,
        p_needs_medical_care: passport.needsMedicalCare,
        p_urgent_rescue: passport.urgentRescue,
        p_behavioral_tier: passport.behavioralTier,
        p_status: passport.status,
        p_notes_ka: passport.notes.ka,
        p_notes_en: passport.notes.en,
      },
    );
    if (error || !createdId) {
      return { ok: false, error: error?.message ?? 'Failed to save dog passport' };
    }
    return {
      ok: true,
      value: { ...passport, id: String(createdId), isApproxLocation: true },
    };
  }

  const { data, error } = await supabase
    .from('dogs')
    .update(payload)
    .eq('id', input.id)
    .select('id')
    .single();
  if (error || !data) {
    return { ok: false, error: error?.message ?? 'Failed to save dog passport' };
  }

  return { ok: true, value: { ...passport, id: String(data.id) } };
}

// ---------- CAPTURE ALERTS ----------

export async function listActiveAlerts(): Promise<CaptureAlert[]> {
  const responded = readRespondedSet();
  const nowIso = new Date().toISOString();

  if (isMockMode() || !supabase) {
    const stored = readJson<CaptureAlert[]>(
      STORAGE_KEYS.alerts,
      INITIAL_MOCK_ALERTS,
    );
    return stored
      .filter((a) => new Date(a.expiresAt).getTime() > Date.now())
      .map((a) => ({
        ...a,
        hasResponded: a.hasResponded || responded.has(a.id),
      }));
  }

  const { data, error } = await supabase
    .from('alerts')
    .select('*, alert_responders(count)')
    .gt('expires_at', nowIso)
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map((row) => {
    const countArr = row.alert_responders as Array<{ count: number }> | null;
    const count = countArr?.[0]?.count ?? 0;
    const id = String(row.id);
    return {
      id,
      lat: Number(row.lat),
      lng: Number(row.lng),
      witnessesNeeded: Boolean(row.witnesses_needed),
      note: String(row.note ?? ''),
      linkedDogId: row.linked_dog_id ? String(row.linked_dog_id) : undefined,
      sourcePostUrl: row.source_post_url
        ? String(row.source_post_url)
        : undefined,
      resolutionStatus:
        (row.resolution_status as AlertResolutionStatus) ?? 'active',
      responderCount: count,
      hasResponded: responded.has(id),
      createdAt: String(row.created_at),
      expiresAt: String(row.expires_at),
    };
  });
}

export async function createCaptureAlert(
  input: CreateAlertInput,
): Promise<Result<CaptureAlert>> {
  const remaining = getAlertCooldownRemainingMs();
  if (remaining > 0) {
    const mins = Math.ceil(remaining / 60_000);
    return {
      ok: false,
      error: `Rate limit: please wait ${mins} min before dropping another alert.`,
    };
  }

  let validatedSourceUrl: string | undefined;
  if (input.sourcePostUrl?.trim()) {
    const check = validateCommunityPostUrl(input.sourcePostUrl);
    if (!check.ok) {
      return { ok: false, error: check.error };
    }
    validatedSourceUrl = check.value.url;
  }

  const reporterHash = await getHashedSessionId();
  const createdAt = new Date();
  const expiresAt = new Date(createdAt.getTime() + 2 * 60 * 60_000);

  if (isMockMode() || !supabase) {
    const created: CaptureAlert = {
      id: `alert-${Date.now()}`,
      lat: input.lat,
      lng: input.lng,
      witnessesNeeded: input.witnessesNeeded,
      note: input.note.trim(),
      linkedDogId: input.linkedDogId || undefined,
      sourcePostUrl: validatedSourceUrl,
      resolutionStatus: 'active',
      responderCount: 1,
      hasResponded: true,
      createdAt: createdAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };
    const existing = await listActiveAlerts();
    writeJson(STORAGE_KEYS.alerts, [created, ...existing]);
    markRespondedLocally(created.id);
    recordAlertPosted();
    return { ok: true, value: created };
  }

  const { data, error } = await supabase.rpc('create_capture_alert', {
    p_lat: input.lat,
    p_lng: input.lng,
    p_witnesses_needed: input.witnessesNeeded,
    p_note: input.note.trim(),
    p_linked_dog_id: input.linkedDogId || null,
    p_reporter_hash: reporterHash,
    p_source_post_url: validatedSourceUrl ?? null,
  });

  if (error || !data) {
    return {
      ok: false,
      error: error?.message ?? 'Unable to create alert (rate limit or network).',
    };
  }

  recordAlertPosted();

  // Trigger Edge Function asynchronously to notify Watch Zones via Web Push & Telegram Bot
  supabase.functions
    .invoke('notify-watch-zones', {
      body: {
        alertId: data.id,
        eventType: 'created',
      },
    })
    .catch(() => undefined);

  return {
    ok: true,
    value: {
      id: String(data.id),
      lat: Number(data.lat),
      lng: Number(data.lng),
      witnessesNeeded: Boolean(data.witnesses_needed),
      note: String(data.note ?? ''),
      linkedDogId: data.linked_dog_id ? String(data.linked_dog_id) : undefined,
      sourcePostUrl: data.source_post_url
        ? String(data.source_post_url)
        : undefined,
      resolutionStatus:
        (data.resolution_status as AlertResolutionStatus) ?? 'active',
      responderCount: 0,
      hasResponded: false,
      createdAt: String(data.created_at),
      expiresAt: String(data.expires_at),
    },
  };
}

export interface AlertStatusUpdateResult {
  status: AlertResolutionStatus;
  votes: number;
  requiredVotes: number;
  applied: boolean;
}

export async function updateAlertResolutionStatus(
  alertId: string,
  status: AlertResolutionStatus,
): Promise<Result<AlertStatusUpdateResult>> {
  const sessionHash = await getHashedSessionId();

  if (isMockMode() || !supabase) {
    const existing = await listActiveAlerts();
    const updated = existing.map((a) =>
      a.id === alertId ? { ...a, resolutionStatus: status } : a,
    );
    writeJson(STORAGE_KEYS.alerts, updated);
    return {
      ok: true,
      value: { status, votes: 1, requiredVotes: 1, applied: true },
    };
  }

  const { data, error } = await supabase.rpc('update_alert_status', {
    p_alert_id: alertId,
    p_status: status,
    p_session_hash: sessionHash,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  const resultRow = (data ?? {}) as {
    resolution_status?: AlertResolutionStatus;
    votes?: number;
    required_votes?: number;
    applied?: boolean;
  };
  const applied = Boolean(resultRow.applied);
  const resolvedStatus = resultRow.resolution_status ?? 'active';

  if (applied) {
    supabase.functions
      .invoke('notify-watch-zones', {
        body: {
          alertId,
          eventType: 'status_updated',
        },
      })
      .catch(() => undefined);
  }

  return {
    ok: true,
    value: {
      status: resolvedStatus,
      votes: Number(resultRow.votes ?? 1),
      requiredVotes: Number(resultRow.required_votes ?? 2),
      applied,
    },
  };
}

export async function respondToAlert(
  alertId: string,
): Promise<Result<{ responderCount: number }>> {
  const responderHash = await getHashedSessionId();
  const alreadyResponded = readRespondedSet().has(alertId);

  if (isMockMode() || !supabase) {
    const alerts = await listActiveAlerts();
    let updatedCount = 1;
    const next = alerts.map((a) => {
      if (a.id !== alertId) return a;
      updatedCount = alreadyResponded ? a.responderCount : a.responderCount + 1;
      return {
        ...a,
        responderCount: updatedCount,
        hasResponded: true,
      };
    });
    writeJson(STORAGE_KEYS.alerts, next);
    markRespondedLocally(alertId);
    return { ok: true, value: { responderCount: updatedCount } };
  }

  const { data, error } = await supabase.rpc('respond_to_alert', {
    p_alert_id: alertId,
    p_responder_hash: responderHash,
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  markRespondedLocally(alertId);
  return { ok: true, value: { responderCount: Number(data ?? 1) } };
}

export function subscribeActiveAlerts(
  onNewAlert: (alert: CaptureAlert) => void,
): () => void {
  if (isMockMode() || !supabase) {
    return () => undefined;
  }

  const channel = supabase
    .channel('live-capture-alerts')
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'alerts',
      },
      (payload) => {
        const row = payload.new as Record<string, unknown>;
        const expiresAt = String(row.expires_at ?? '');
        if (expiresAt && new Date(expiresAt).getTime() <= Date.now()) {
          return;
        }
        onNewAlert({
          id: String(row.id),
          lat: Number(row.lat),
          lng: Number(row.lng),
          witnessesNeeded: Boolean(row.witnesses_needed),
          note: String(row.note ?? ''),
          linkedDogId: row.linked_dog_id
            ? String(row.linked_dog_id)
            : undefined,
          sourcePostUrl: row.source_post_url
            ? String(row.source_post_url)
            : undefined,
          resolutionStatus:
            (row.resolution_status as AlertResolutionStatus) ?? 'active',
          responderCount: 0,
          hasResponded: false,
          createdAt: String(row.created_at),
          expiresAt,
        });
      },
    )
    .subscribe();

  return () => {
    supabase?.removeChannel(channel);
  };
}

// ---------- WATCH ZONES ----------

export async function listWatchZones(): Promise<WatchZone[]> {
  return readJson<WatchZone[]>(STORAGE_KEYS.watchZones, []);
}

export async function saveWatchZone(
  zone: Omit<WatchZone, 'id' | 'createdAt'>,
  pushSubscriptionJson?: PushSubscriptionJSON | null,
): Promise<Result<WatchZone[]>> {
  const current = await listWatchZones();
  if (current.length >= 2) {
    return { ok: false, error: 'Maximum 2 Watch Zones allowed' };
  }

  let zoneId = `wz-${Date.now()}`;
  const createdAt = new Date().toISOString();

  if (!isMockMode() && supabase && pushSubscriptionJson) {
    const sessionHash = await getHashedSessionId();
    const { data, error } = await supabase.rpc('create_watch_zone', {
      p_session_hash: sessionHash,
      p_label: zone.label,
      p_lat: zone.lat,
      p_lng: zone.lng,
      p_radius_km: zone.radiusKm,
      p_push_subscription: pushSubscriptionJson,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    if (data) {
      zoneId = String(data);
    }
  }

  const created: WatchZone = {
    ...zone,
    id: zoneId,
    createdAt,
  };

  const next = [...current, created];
  writeJson(STORAGE_KEYS.watchZones, next);
  return { ok: true, value: next };
}

export async function deleteWatchZone(id: string): Promise<WatchZone[]> {
  if (!isMockMode() && supabase) {
    const sessionHash = await getHashedSessionId();
    await supabase
      .rpc('delete_watch_zone_by_session', {
        p_id: id,
        p_session_hash: sessionHash,
      })
      .then(() => undefined, () => undefined);
  }
  const current = await listWatchZones();
  const next = current.filter((z) => z.id !== id);
  writeJson(STORAGE_KEYS.watchZones, next);
  return next;
}

// ---------- FOSTER HOSTS & SPONSORSHIPS ----------

export async function listPublicFosters(): Promise<PublicFosterHost[]> {
  if (isMockMode() || !supabase) {
    return readJson<PublicFosterHost[]>(
      STORAGE_KEYS.fosters,
      INITIAL_MOCK_FOSTERS,
    );
  }

  // Strictly query the privacy-preserving Postgres view (jittered coordinates only)
  const { data, error } = await supabase
    .from('public_fosters_view')
    .select('*')
    .eq('open_capacity', true);

  if (error || !data) {
    return [];
  }

  return data.map((row) => ({
    id: String(row.id),
    displayName: String(row.display_name ?? ''),
    neighborhood: String(row.neighborhood ?? ''),
    city: String(row.city ?? 'Tbilisi'),
    approxLat: Number(row.approx_lat),
    approxLng: Number(row.approx_lng),
    capacityDogs: Number(row.capacity_dogs ?? 1),
    fenceSecurity: row.fence_security as FenceSecurity,
    neededSupport: {
      ka: String(row.needed_support_ka ?? ''),
      en: String(row.needed_support_en ?? ''),
    },
    isVerified: Boolean(row.is_verified),
    openCapacity: Boolean(row.open_capacity),
  }));
}

export async function createFosterHost(
  input: CreateFosterInput,
): Promise<Result<PublicFosterHost>> {
  const id = `foster-${Date.now()}`;
  const jittered = jitterCoordinates(input.lat, input.lng, id);
  const created: PublicFosterHost = {
    id,
    displayName: input.displayName.trim(),
    neighborhood: input.neighborhood.trim(),
    city: input.city.trim() || 'Tbilisi',
    approxLat: jittered.lat,
    approxLng: jittered.lng,
    capacityDogs: Math.max(1, Math.min(10, input.capacityDogs)),
    fenceSecurity: input.fenceSecurity,
    neededSupport: {
      ka: input.supportKa.trim(),
      en: input.supportEn.trim(),
    },
    isVerified: false,
    openCapacity: true,
  };

  if (isMockMode() || !supabase) {
    const current = await listPublicFosters();
    writeJson(STORAGE_KEYS.fosters, [created, ...current]);
    return { ok: true, value: created };
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return {
      ok: false,
      error: 'Sign in required to publish a verified foster space in live mode.',
    };
  }

  const { data: inserted, error } = await supabase
    .from('foster_hosts')
    .insert({
      owner_id: userData.user.id,
      display_name: created.displayName,
      neighborhood: created.neighborhood,
      city: created.city,
      exact_lat: input.lat,
      exact_lng: input.lng,
      approx_lat: created.approxLat,
      approx_lng: created.approxLng,
      capacity_dogs: created.capacityDogs,
      fence_security: created.fenceSecurity,
      needed_support_ka: created.neededSupport.ka,
      needed_support_en: created.neededSupport.en,
      open_capacity: true,
    })
    .select('id')
    .single();

  if (error || !inserted) {
    return { ok: false, error: error?.message ?? 'Failed to publish foster space' };
  }

  return { ok: true, value: { ...created, id: String(inserted.id) } };
}

export async function listSponsorships(): Promise<SponsorshipNeed[]> {
  if (isMockMode() || !supabase) {
    return readJson<SponsorshipNeed[]>(
      STORAGE_KEYS.sponsorships,
      INITIAL_MOCK_SPONSORSHIPS,
    );
  }

  const { data, error } = await supabase
    .from('sponsorships')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map((row) => ({
    id: String(row.id),
    fosterHostId: String(row.foster_host_id),
    fosterLabel: String(row.foster_label ?? ''),
    neighborhood: String(row.neighborhood ?? ''),
    title: { ka: String(row.title_ka ?? ''), en: String(row.title_en ?? '') },
    description: {
      ka: String(row.description_ka ?? ''),
      en: String(row.description_en ?? ''),
    },
    monthlyTargetGel: Number(row.monthly_target_gel ?? 100),
    pledgedGel: Number(row.pledged_gel ?? 0),
    tbcIban: row.tbc_iban ? String(row.tbc_iban) : '',
    bogIban: row.bog_iban ? String(row.bog_iban) : '',
    isOneTime: Boolean(row.is_one_time),
    isVerified: Boolean(row.is_verified),
  }));
}

export async function pledgeSponsorship(
  sponsorshipId: string,
  amountGel = 25,
): Promise<SponsorshipNeed[]> {
  const current = await listSponsorships();
  if (isMockMode() || !supabase) {
    const next = current.map((item) =>
      item.id === sponsorshipId
        ? { ...item, pledgedGel: item.pledgedGel + amountGel }
        : item,
    );
    writeJson(STORAGE_KEYS.sponsorships, next);
    return next;
  }

  const { data } = await supabase.rpc('pledge_sponsorship', {
    p_sponsorship_id: sponsorshipId,
    p_amount_gel: amountGel,
  });
  const updatedPledge = typeof data === 'number' ? data : null;
  return current.map((item) =>
    item.id === sponsorshipId
      ? {
          ...item,
          pledgedGel: updatedPledge ?? item.pledgedGel + amountGel,
        }
      : item,
  );
}

// ---------- PRIVATE REALTIME HANDOFF CHAT ----------

export async function listChatMessages(
  threadId: string,
): Promise<ChatMessage[]> {
  if (isMockMode() || !supabase) {
    const all = readJson<ChatMessage[]>(STORAGE_KEYS.chat, INITIAL_MOCK_CHAT);
    return all.filter((m) => m.threadId === threadId);
  }

  const [{ data: userData }, { data, error }] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from('messages')
      .select('*')
      .eq('thread_id', threadId)
      .order('created_at', { ascending: true }),
  ]);

  if (error || !data) {
    return [];
  }

  const currentUid = userData.user?.id;
  return data.map((row) => ({
    id: String(row.id),
    threadId: String(row.thread_id),
    senderAlias: String(row.sender_alias ?? 'Member'),
    isOwn: Boolean(currentUid && String(row.sender_id) === currentUid),
    body: String(row.body ?? ''),
    createdAt: String(row.created_at),
  }));
}

export async function sendChatMessage(
  threadId: string,
  body: string,
  senderAlias = 'Volunteer Citizen',
): Promise<Result<ChatMessage>> {
  const trimmed = body.trim();
  if (!trimmed) {
    return { ok: false, error: 'Message cannot be empty' };
  }

  const message: ChatMessage = {
    id: `msg-${Date.now()}`,
    threadId,
    senderAlias,
    isOwn: true,
    body: trimmed,
    createdAt: new Date().toISOString(),
  };

  if (isMockMode() || !supabase) {
    const all = readJson<ChatMessage[]>(STORAGE_KEYS.chat, INITIAL_MOCK_CHAT);
    writeJson(STORAGE_KEYS.chat, [...all, message]);
    return { ok: true, value: message };
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return {
      ok: false,
      error: 'Please sign in to send private handoff messages.',
    };
  }

  const { data, error } = await supabase
    .from('messages')
    .insert({
      thread_id: threadId,
      sender_id: userData.user.id,
      sender_alias: senderAlias,
      body: trimmed,
    })
    .select()
    .single();

  if (error || !data) {
    return { ok: false, error: error?.message ?? 'Failed to send message' };
  }

  return {
    ok: true,
    value: {
      ...message,
      id: String(data.id),
      createdAt: String(data.created_at),
    },
  };
}

export function subscribeChatThread(
  threadId: string,
  onMessage: (msg: ChatMessage) => void,
): () => void {
  if (isMockMode() || !supabase) {
    return () => undefined;
  }

  const channel = supabase
    .channel(`handoff-${threadId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `thread_id=eq.${threadId}`,
      },
      (payload) => {
        const row = payload.new as Record<string, unknown>;
        onMessage({
          id: String(row.id),
          threadId: String(row.thread_id),
          senderAlias: String(row.sender_alias ?? 'Member'),
          isOwn: false,
          body: String(row.body ?? ''),
          createdAt: String(row.created_at),
        });
      },
    )
    .subscribe();

  return () => {
    supabase?.removeChannel(channel);
  };
}

// ---------- VETS & TRAINERS ----------

export async function listVets(): Promise<VetEntry[]> {
  if (isMockMode() || !supabase) {
    return MOCK_VETS;
  }

  const { data, error } = await supabase
    .from('vets')
    .select('*')
    .order('is_verified', { ascending: false });

  if (error || !data || data.length === 0) {
    return MOCK_VETS;
  }

  return data.map((row) => ({
    id: String(row.id),
    name: { ka: String(row.name_ka ?? ''), en: String(row.name_en ?? '') },
    category: row.category as VetCategory,
    city: String(row.city ?? ''),
    district: String(row.district ?? ''),
    address: {
      ka: String(row.address_ka ?? ''),
      en: String(row.address_en ?? ''),
    },
    phone: String(row.phone ?? ''),
    hours: { ka: String(row.hours_ka ?? ''), en: String(row.hours_en ?? '') },
    is24hEmergency: Boolean(row.is_24h_emergency),
    lowCostSterilization: Boolean(row.low_cost_sterilization),
    isVerified: Boolean(row.is_verified),
    lat: Number(row.lat),
    lng: Number(row.lng),
    services: {
      ka: String(row.services_ka ?? ''),
      en: String(row.services_en ?? ''),
    },
  }));
}

// ---------- VERIFIED CLINIC FREE CARE OFFERS ----------

export interface CreateVetOfferInput {
  vetId?: string;
  clinicName: string;
  city: string;
  contactPhone: string;
  offerType: VetOfferType;
  eligibility: VetEligibility;
  exclusionsKa: string;
  exclusionsEn: string;
  scheduleNoteKa: string;
  scheduleNoteEn: string;
  validUntil: string;
}

function mapVetOfferRow(
  row: Record<string, unknown>,
  reportedSet: Set<string>,
): VetOffer {
  const id = String(row.id);
  return {
    id,
    vetId: row.vet_id ? String(row.vet_id) : undefined,
    clinicName: String(row.clinic_name ?? ''),
    city: String(row.city ?? 'Tbilisi'),
    contactPhone: String(row.contact_phone ?? ''),
    offerType: (row.offer_type as VetOfferType) ?? 'free_exam',
    eligibility: (row.eligibility as VetEligibility) ?? 'stray_rescues',
    exclusions: {
      ka: String(row.exclusions_ka ?? ''),
      en: String(row.exclusions_en ?? ''),
    },
    scheduleNote: {
      ka: String(row.schedule_note_ka ?? ''),
      en: String(row.schedule_note_en ?? ''),
    },
    validUntil: String(row.valid_until ?? ''),
    isActive: Boolean(row.is_active),
    isVerified: Boolean(row.is_verified),
    createdBy: row.created_by ? String(row.created_by) : undefined,
    endedReportsCount: Number(row.ended_reports_count ?? 0),
    hasReportedEnded: reportedSet.has(id),
    createdAt: String(row.created_at ?? new Date().toISOString()),
  };
}

export async function listVetOffers(): Promise<VetOffer[]> {
  const reportedIds = readJson<string[]>(STORAGE_KEYS.reportedVetOffers, []);
  const reportedSet = new Set(reportedIds);

  if (isMockMode() || !supabase) {
    const today = new Date().toISOString().slice(0, 10);
    const items = readJson(STORAGE_KEYS.vetOffers, INITIAL_MOCK_VET_OFFERS);
    return items
      .filter((o) => o.validUntil >= today && o.endedReportsCount < 3)
      .map((o) => ({ ...o, hasReportedEnded: reportedSet.has(o.id) }));
  }

  const { data, error } = await supabase
    .from('vet_offers')
    .select('*')
    .order('is_verified', { ascending: false })
    .order('created_at', { ascending: false });

  if (error || !data) {
    return [];
  }

  return data.map((row) =>
    mapVetOfferRow(row as Record<string, unknown>, reportedSet),
  );
}

export async function createVetOffer(
  input: CreateVetOfferInput,
): Promise<Result<VetOffer>> {
  const today = new Date().toISOString().slice(0, 10);
  if (!input.clinicName.trim() || !input.contactPhone.trim()) {
    return {
      ok: false,
      error: 'Clinic name and verification phone number are required.',
    };
  }
  if (!input.scheduleNoteKa.trim() && !input.scheduleNoteEn.trim()) {
    return {
      ok: false,
      error: 'Please specify the days, hours, or daily slot limit.',
    };
  }
  if (!input.validUntil || input.validUntil < today) {
    return {
      ok: false,
      error: 'Valid-until date must be today or in the future.',
    };
  }

  const schedKa = (input.scheduleNoteKa || input.scheduleNoteEn).trim();
  const schedEn = (input.scheduleNoteEn || input.scheduleNoteKa).trim();
  const exclKa = (input.exclusionsKa || input.exclusionsEn).trim();
  const exclEn = (input.exclusionsEn || input.exclusionsKa).trim();

  if (isMockMode() || !supabase) {
    const user = await getCurrentUser();
    const created: VetOffer = {
      id: `offer-${Date.now()}`,
      vetId: input.vetId || undefined,
      clinicName: input.clinicName.trim(),
      city: input.city.trim() || 'Tbilisi',
      contactPhone: input.contactPhone.trim(),
      offerType: input.offerType,
      eligibility: input.eligibility,
      exclusions: { ka: exclKa, en: exclEn },
      scheduleNote: { ka: schedKa, en: schedEn },
      validUntil: input.validUntil,
      isActive: true,
      isVerified: false,
      createdBy: user?.id ?? 'mock-vet-user',
      endedReportsCount: 0,
      hasReportedEnded: false,
      createdAt: new Date().toISOString(),
    };
    const current = readJson<VetOffer[]>(
      STORAGE_KEYS.vetOffers,
      INITIAL_MOCK_VET_OFFERS,
    );
    writeJson(STORAGE_KEYS.vetOffers, [created, ...current]);
    return { ok: true, value: created };
  }

  const { data: userData } = await supabase.auth.getUser();
  if (!userData.user) {
    return {
      ok: false,
      error: 'Sign in required to submit a clinic free-care offer.',
    };
  }

  const { data: inserted, error } = await supabase
    .from('vet_offers')
    .insert({
      vet_id: input.vetId || null,
      clinic_name: input.clinicName.trim(),
      city: input.city.trim() || 'Tbilisi',
      contact_phone: input.contactPhone.trim(),
      offer_type: input.offerType,
      eligibility: input.eligibility,
      exclusions_ka: exclKa,
      exclusions_en: exclEn,
      schedule_note_ka: schedKa,
      schedule_note_en: schedEn,
      valid_until: input.validUntil,
      is_active: true,
      is_verified: false,
      ended_reports_count: 0,
      created_by: userData.user.id,
    })
    .select('*')
    .single();

  if (error || !inserted) {
    return { ok: false, error: error?.message ?? 'Failed to submit clinic offer' };
  }

  return {
    ok: true,
    value: mapVetOfferRow(inserted as Record<string, unknown>, new Set()),
  };
}

export async function toggleVetOfferActive(
  offerId: string,
  nextActive: boolean,
): Promise<Result<boolean>> {
  if (isMockMode() || !supabase) {
    const current = readJson<VetOffer[]>(
      STORAGE_KEYS.vetOffers,
      INITIAL_MOCK_VET_OFFERS,
    );
    writeJson(
      STORAGE_KEYS.vetOffers,
      current.map((o) =>
        o.id === offerId ? { ...o, isActive: nextActive } : o,
      ),
    );
    return { ok: true, value: nextActive };
  }

  const { error } = await supabase
    .from('vet_offers')
    .update({ is_active: nextActive })
    .eq('id', offerId);

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, value: nextActive };
}

export async function reportVetOfferEnded(
  offerId: string,
): Promise<Result<number>> {
  const reported = readJson<string[]>(STORAGE_KEYS.reportedVetOffers, []);
  if (!reported.includes(offerId)) {
    writeJson(STORAGE_KEYS.reportedVetOffers, [...reported, offerId]);
  }

  if (isMockMode() || !supabase) {
    const current = readJson<VetOffer[]>(
      STORAGE_KEYS.vetOffers,
      INITIAL_MOCK_VET_OFFERS,
    );
    let updatedCount = 1;
    const next = current.map((o) => {
      if (o.id !== offerId) return o;
      updatedCount = o.endedReportsCount + 1;
      return { ...o, endedReportsCount: updatedCount };
    });
    writeJson(STORAGE_KEYS.vetOffers, next);
    return { ok: true, value: updatedCount };
  }

  const { data, error } = await supabase.rpc('report_vet_offer_ended', {
    p_offer_id: offerId,
    p_session_hash: getHashedSessionId(),
  });

  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, value: Number(data ?? 1) };
}
