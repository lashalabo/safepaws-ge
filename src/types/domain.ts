export type Lang = 'ka' | 'en';

export type TabId = 'map' | 'dogs' | 'foster' | 'vets' | 'guide';

export type BehavioralTier =
  | 'gentle_apartment'
  | 'shy_enclosed_yard'
  | 'needs_trainer';

export type DogStatus =
  | 'on_street'
  | 'in_temporary_foster'
  | 'adopted'
  | 'taken_to_shelter_missing';

export type FenceSecurity =
  | 'fully_fenced'
  | 'indoor_apartment'
  | 'needs_fence_repair';

export type VetCategory = 'vet_clinic' | 'sterilization' | 'trainer';

export type VideoPlatform = 'telegram' | 'tiktok' | 'instagram' | 'youtube';

export type Result<T, E = string> =
  | { ok: true; value: T }
  | { ok: false; error: E };

export interface ExternalVideoLink {
  url: string;
  platform: VideoPlatform;
  label: string;
}

export interface BilingualText {
  ka: string;
  en: string;
}

export interface DogPassport {
  id: string;
  name: BilingualText;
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
  notes: BilingualText;
  isApproxLocation?: boolean;
  updatedAt: string;
}

export type AlertResolutionStatus = 'active' | 'dog_safe_indoors' | 'van_left';

export interface CaptureAlert {
  id: string;
  lat: number;
  lng: number;
  witnessesNeeded: boolean;
  note: string;
  linkedDogId?: string;
  sourcePostUrl?: string;
  resolutionStatus: AlertResolutionStatus;
  responderCount: number;
  hasResponded: boolean;
  createdAt: string;
  expiresAt: string;
}

export interface WatchZone {
  id: string;
  label: string;
  lat: number;
  lng: number;
  radiusKm: number;
  pushEnabled: boolean;
  createdAt: string;
}

export interface PublicFosterHost {
  id: string;
  displayName: string;
  neighborhood: string;
  city: string;
  approxLat: number;
  approxLng: number;
  capacityDogs: number;
  fenceSecurity: FenceSecurity;
  neededSupport: BilingualText;
  isVerified: boolean;
  openCapacity: boolean;
}

export interface SponsorshipNeed {
  id: string;
  fosterHostId: string;
  fosterLabel: string;
  neighborhood: string;
  dogName?: BilingualText;
  title: BilingualText;
  description: BilingualText;
  monthlyTargetGel: number;
  pledgedGel: number;
  tbcIban: string;
  bogIban: string;
  isOneTime: boolean;
  isVerified: boolean;
}

export interface ChatMessage {
  id: string;
  threadId: string;
  senderAlias: string;
  isOwn: boolean;
  body: string;
  createdAt: string;
}

export interface VetEntry {
  id: string;
  name: BilingualText;
  category: VetCategory;
  city: string;
  district: string;
  address: BilingualText;
  phone: string;
  hours: BilingualText;
  is24hEmergency: boolean;
  lowCostSterilization: boolean;
  isVerified: boolean;
  lat: number;
  lng: number;
  services: BilingualText;
}

export type VetOfferType =
  | 'free_vaccination'
  | 'free_exam'
  | 'free_sterilization'
  | 'rescue_discount';

export type VetEligibility = 'stray_rescues' | 'ear_tagged_only' | 'all_dogs';

export interface VetOffer {
  id: string;
  vetId?: string;
  clinicName: string;
  city: string;
  contactPhone: string;
  offerType: VetOfferType;
  eligibility: VetEligibility;
  exclusions: BilingualText;
  scheduleNote: BilingualText;
  validUntil: string;
  isActive: boolean;
  isVerified: boolean;
  createdBy?: string;
  endedReportsCount: number;
  hasReportedEnded?: boolean;
  createdAt: string;
}

export interface RegionPreset {
  id: string;
  labelKa: string;
  labelEn: string;
  lat: number;
  lng: number;
  zoom: number;
}

export interface MunicipalFacility {
  id: string;
  name: BilingualText;
  agencyType: 'shelter' | 'hq';
  city: string;
  address: BilingualText;
  phone?: string;
  secondaryPhone?: string;
  website?: string;
  lat: number;
  lng: number;
  notes: BilingualText;
}
