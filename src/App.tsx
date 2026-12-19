import React, { useCallback, useEffect, useState } from 'react';
import { AuthModal } from './components/AuthModal';
import { BottomNav } from './components/BottomNav';
import { Header } from './components/Header';
import { InstallBanner } from './components/InstallBanner';
import { PrintableDossier } from './components/PrintableDossier';
import { RapidWitnessModal } from './components/RapidWitnessModal';
import { WatchZoneModal } from './components/WatchZoneModal';
import { I18nProvider } from './i18n';
import { DogsScreen } from './screens/DogsScreen';
import { FosterScreen } from './screens/FosterScreen';
import { GuideScreen } from './screens/GuideScreen';
import { MapScreen } from './screens/MapScreen';
import { VetsScreen } from './screens/VetsScreen';
import {
  createCaptureAlert,
  createFosterHost,
  createVetOffer,
  deleteWatchZone,
  getCurrentUser,
  listActiveAlerts,
  listDogs,
  listPublicFosters,
  listSponsorships,
  listVetOffers,
  listVets,
  listWatchZones,
  pledgeSponsorship,
  reportVetOfferEnded,
  respondToAlert,
  saveWatchZone,
  sendMagicLink,
  signOutUser,
  subscribeAuthState,
  toggleVetOfferActive,
  updateAlertResolutionStatus,
  upsertDog,
  type AuthUserSummary,
  type CreateFosterInput,
  type CreateVetOfferInput,
  type UpsertDogInput,
} from './services/dataService';
import type {
  AlertResolutionStatus,
  CaptureAlert,
  DogPassport,
  PublicFosterHost,
  SponsorshipNeed,
  TabId,
  VetEntry,
  VetOffer,
  WatchZone,
} from './types/domain';
import { DEFAULT_CENTER } from './utils/geo';

function parseDeepLinkHash(): {
  alertId: string | null;
  dogId: string | null;
} {
  if (typeof window === 'undefined') return { alertId: null, dogId: null };
  const hash = window.location.hash;
  if (hash.startsWith('#alert=')) {
    return {
      alertId: decodeURIComponent(hash.slice('#alert='.length)) || null,
      dogId: null,
    };
  }
  if (hash.startsWith('#dog=')) {
    return {
      alertId: null,
      dogId: decodeURIComponent(hash.slice('#dog='.length)) || null,
    };
  }
  return { alertId: null, dogId: null };
}

function SafePawsShell(): React.ReactElement {
  const initialDeepLink = parseDeepLinkHash();
  const [activeTab, setActiveTab] = useState<TabId>(() =>
    initialDeepLink.dogId ? 'dogs' : 'map',
  );
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );

  const [authUser, setAuthUser] = useState<AuthUserSummary | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const [dogs, setDogs] = useState<DogPassport[]>([]);
  const [alerts, setAlerts] = useState<CaptureAlert[]>([]);
  const [fosters, setFosters] = useState<PublicFosterHost[]>([]);
  const [sponsorships, setSponsorships] = useState<SponsorshipNeed[]>([]);
  const [vets, setVets] = useState<VetEntry[]>([]);
  const [vetOffers, setVetOffers] = useState<VetOffer[]>([]);
  const [watchZones, setWatchZones] = useState<WatchZone[]>([]);

  const [focusedAlertId, setFocusedAlertId] = useState<string | null>(
    () => initialDeepLink.alertId,
  );
  const [selectedDogId, setSelectedDogId] = useState<string | null>(
    () => initialDeepLink.dogId,
  );
  const [printDog, setPrintDog] = useState<DogPassport | null>(null);
  const [witnessModalAlert, setWitnessModalAlert] =
    useState<CaptureAlert | null>(null);
  const [witnessModalOpen, setWitnessModalOpen] = useState(false);
  const [watchZoneModalOpen, setWatchZoneModalOpen] = useState(false);
  const [mapCenter, setMapCenter] = useState<{ lat: number; lng: number }>({
    lat: DEFAULT_CENTER[0],
    lng: DEFAULT_CENTER[1],
  });

  const refreshData = useCallback(async () => {
    const [d, a, f, s, v, vo, wz, user] = await Promise.all([
      listDogs(),
      listActiveAlerts(),
      listPublicFosters(),
      listSponsorships(),
      listVets(),
      listVetOffers(),
      listWatchZones(),
      getCurrentUser(),
    ]);
    setDogs(d);
    setAlerts(a);
    setFosters(f);
    setSponsorships(s);
    setVets(v);
    setVetOffers(vo);
    setWatchZones(wz);
    setAuthUser(user);
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  useEffect(() => {
    return subscribeAuthState((user) => {
      setAuthUser(user);
    });
  }, []);

  // Poll active Red Alerts every 25s while visible (scales beyond Supabase Free Tier's 200 Realtime WS limit)
  useEffect(() => {
    const syncAlerts = () => {
      if (document.visibilityState === 'visible') {
        listActiveAlerts().then(setAlerts).catch(() => undefined);
      }
    };
    const timer = window.setInterval(syncAlerts, 25_000);
    document.addEventListener('visibilitychange', syncAlerts);
    window.addEventListener('focus', syncAlerts);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', syncAlerts);
      window.removeEventListener('focus', syncAlerts);
    };
  }, []);

  // Push notification & shared link deep-link handling (/#alert=<id> and /#dog=<id>)
  useEffect(() => {
    const onHashChange = () => {
      const { alertId, dogId } = parseDeepLinkHash();
      if (alertId) {
        setActiveTab('map');
        setFocusedAlertId(alertId);
      } else if (dogId) {
        setActiveTab('dogs');
        setSelectedDogId(dogId);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Auto-expire Red Alerts in the UI every 30s
  useEffect(() => {
    const timer = window.setInterval(() => {
      setAlerts((prev) =>
        prev.filter((a) => new Date(a.expiresAt).getTime() > Date.now()),
      );
    }, 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSignIn = async (email: string) => {
    const res = await sendMagicLink(email);
    if (!res.ok) return { ok: false, error: res.error };
    const user = await getCurrentUser();
    setAuthUser(user);
    return { ok: true, mode: res.value };
  };

  const handleSignOut = async () => {
    await signOutUser();
    setAuthUser(null);
  };

  const handleCreateAlert = async (payload: {
    lat: number;
    lng: number;
    witnessesNeeded: boolean;
    note: string;
    linkedDogId?: string;
    sourcePostUrl?: string;
  }) => {
    const res = await createCaptureAlert(payload);
    if (!res.ok) return { ok: false, error: res.error };
    setAlerts((prev) => [res.value, ...prev]);
    return { ok: true };
  };

  const handleUpdateAlertStatus = async (
    alertId: string,
    status: AlertResolutionStatus,
  ): Promise<{ applied: boolean }> => {
    const res = await updateAlertResolutionStatus(alertId, status);
    if (res.ok && res.value.applied) {
      setAlerts((prev) =>
        prev.map((a) =>
          a.id === alertId
            ? { ...a, resolutionStatus: res.value.status }
            : a,
        ),
      );
      return { applied: true };
    }
    return { applied: false };
  };

  const handleImOnMyWay = async (alert: CaptureAlert) => {
    const res = await respondToAlert(alert.id);
    const updatedAlert: CaptureAlert = res.ok
      ? {
          ...alert,
          responderCount: res.value.responderCount,
          hasResponded: true,
        }
      : alert;

    setAlerts((prev) =>
      prev.map((a) => (a.id === alert.id ? updatedAlert : a)),
    );
    setWitnessModalAlert(updatedAlert);
    setWitnessModalOpen(true);
  };

  const handleSaveDog = async (input: UpsertDogInput) => {
    const res = await upsertDog(input);
    if (!res.ok) return { ok: false, error: res.error };
    const updatedList = await listDogs();
    setDogs(updatedList);
    return { ok: true };
  };

  const handlePrintDossier = (dog: DogPassport) => {
    setPrintDog(dog);
    window.setTimeout(() => {
      window.print();
    }, 100);
  };

  const handleCreateFoster = async (input: CreateFosterInput) => {
    const res = await createFosterHost(input);
    if (!res.ok) return { ok: false, error: res.error };
    setFosters((prev) => [res.value, ...prev]);
    return { ok: true };
  };

  const handlePledge = async (sponsorshipId: string) => {
    const next = await pledgeSponsorship(sponsorshipId, 25);
    setSponsorships(next);
  };

  const handleCreateVetOffer = async (input: CreateVetOfferInput) => {
    const res = await createVetOffer(input);
    if (!res.ok) return { ok: false, error: res.error };
    const refreshed = await listVetOffers();
    setVetOffers(refreshed);
    return { ok: true };
  };

  const handleToggleVetOffer = async (
    offerId: string,
    nextActive: boolean,
  ) => {
    const res = await toggleVetOfferActive(offerId, nextActive);
    if (res.ok) {
      setVetOffers((prev) =>
        prev.map((o) => (o.id === offerId ? { ...o, isActive: nextActive } : o)),
      );
    }
  };

  const handleReportVetOfferEnded = async (offerId: string) => {
    const res = await reportVetOfferEnded(offerId);
    if (res.ok) {
      setVetOffers((prev) =>
        prev
          .map((o) =>
            o.id === offerId
              ? {
                  ...o,
                  endedReportsCount: res.value,
                  hasReportedEnded: true,
                }
              : o,
          )
          .filter((o) => o.endedReportsCount < 3),
      );
    }
  };

  const handleSaveWatchZone = async (
    zone: Omit<WatchZone, 'id' | 'createdAt'>,
    pushSub?: PushSubscriptionJSON | null,
  ) => {
    const res = await saveWatchZone(zone, pushSub);
    if (res.ok) {
      setWatchZones(res.value);
    }
  };

  const handleDeleteWatchZone = async (id: string) => {
    const next = await deleteWatchZone(id);
    setWatchZones(next);
  };

  const linkedWitnessDog = witnessModalAlert?.linkedDogId
    ? dogs.find((d) => d.id === witnessModalAlert.linkedDogId)
    : undefined;

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-brand-bg text-slate-900 print:block print:h-auto print:overflow-visible">
      <Header
        isOnline={isOnline}
        watchZoneCount={watchZones.length}
        isSignedIn={Boolean(authUser)}
        onOpenWatchZones={() => setWatchZoneModalOpen(true)}
        onOpenAuth={() => setAuthModalOpen(true)}
      />

      <InstallBanner />

      <main
        className={`no-print relative min-h-0 flex-1 ${
          activeTab === 'map' ? 'overflow-hidden' : 'overflow-y-auto'
        }`}
      >
        {activeTab === 'map' && (
          <MapScreen
            dogs={dogs}
            alerts={alerts}
            fosters={fosters}
            watchZones={watchZones}
            focusedAlertId={focusedAlertId}
            onCreateAlert={handleCreateAlert}
            onImOnMyWay={handleImOnMyWay}
            onUpdateAlertStatus={handleUpdateAlertStatus}
            onOpenDogPassport={(dogId) => {
              setSelectedDogId(dogId);
              setActiveTab('dogs');
            }}
            onOpenFosterTab={() => setActiveTab('foster')}
            onOpenWatchZones={() => setWatchZoneModalOpen(true)}
            onMapCenterChange={setMapCenter}
          />
        )}

        {activeTab === 'dogs' && (
          <DogsScreen
            dogs={dogs}
            selectedDogId={selectedDogId}
            onSelectDog={setSelectedDogId}
            onSaveDog={handleSaveDog}
            onPrintDossier={handlePrintDossier}
          />
        )}

        {activeTab === 'foster' && (
          <FosterScreen
            fosters={fosters}
            sponsorships={sponsorships}
            onCreateFoster={handleCreateFoster}
            onPledge={handlePledge}
          />
        )}

        {activeTab === 'vets' && (
          <VetsScreen
            vets={vets}
            vetOffers={vetOffers}
            currentUserId={authUser?.id}
            onOpenAuth={() => setAuthModalOpen(true)}
            onCreateOffer={handleCreateVetOffer}
            onToggleOfferActive={handleToggleVetOffer}
            onReportOfferEnded={handleReportVetOfferEnded}
          />
        )}

        {activeTab === 'guide' && (
          <GuideScreen
            onOpenRapidChecklist={() => {
              setWitnessModalAlert(alerts[0] ?? null);
              setWitnessModalOpen(true);
            }}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onChange={setActiveTab}
        activeAlertCount={alerts.length}
      />

      <RapidWitnessModal
        isOpen={witnessModalOpen}
        alert={witnessModalAlert}
        linkedDog={linkedWitnessDog}
        onClose={() => setWitnessModalOpen(false)}
      />

      <WatchZoneModal
        isOpen={watchZoneModalOpen}
        mapCenter={mapCenter}
        zones={watchZones}
        onSaveZone={handleSaveWatchZone}
        onDeleteZone={handleDeleteWatchZone}
        onClose={() => setWatchZoneModalOpen(false)}
      />

      <AuthModal
        isOpen={authModalOpen}
        user={authUser}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
        onClose={() => setAuthModalOpen(false)}
      />

      <PrintableDossier dog={printDog} />
    </div>
  );
}

export function App(): React.ReactElement {
  return (
    <I18nProvider>
      <SafePawsShell />
    </I18nProvider>
  );
}

export default App;
