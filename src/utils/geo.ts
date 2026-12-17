import type { RegionPreset } from '../types/domain';

export const DEFAULT_CENTER: [number, number] = [41.7151, 44.8271];

export const REGION_PRESETS: RegionPreset[] = [
  {
    id: 'tbilisi',
    labelKa: 'თბილისი',
    labelEn: 'Tbilisi',
    lat: 41.7151,
    lng: 44.8271,
    zoom: 12,
  },
  {
    id: 'batumi',
    labelKa: 'ბათუმი',
    labelEn: 'Batumi',
    lat: 41.6168,
    lng: 41.6367,
    zoom: 13,
  },
  {
    id: 'kutaisi',
    labelKa: 'ქუთაისი',
    labelEn: 'Kutaisi',
    lat: 42.2679,
    lng: 42.6946,
    zoom: 13,
  },
  {
    id: 'gori',
    labelKa: 'გორი',
    labelEn: 'Gori',
    lat: 41.9842,
    lng: 44.1158,
    zoom: 13,
  },
  {
    id: 'rustavi',
    labelKa: 'რუსთავი',
    labelEn: 'Rustavi',
    lat: 41.5495,
    lng: 44.9932,
    zoom: 13,
  },
  {
    id: 'rural',
    labelKa: 'რეგიონები / სოფლები',
    labelEn: 'Rural Areas',
    lat: 41.9198,
    lng: 45.4731,
    zoom: 9,
  },
];

const EARTH_RADIUS_KM = 6371;

function toRadians(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Computes great-circle distance in kilometers between two WGS84 coordinates.
 */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_KM * c;
}

/**
 * Produces a deterministic ~0.5–0.9 km privacy offset so foster home addresses
 * are never exposed at exact street coordinates.
 */
export function jitterCoordinates(
  lat: number,
  lng: number,
  seed: string,
): { lat: number; lng: number } {
  let hash = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    hash ^= seed.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const angle = ((hash >>> 0) % 360) * (Math.PI / 180);
  const distanceKm = 0.55 + (((hash >>> 8) % 35) / 100);
  const dLat = (distanceKm / 111.32) * Math.cos(angle);
  const dLng =
    (distanceKm / (111.32 * Math.cos(toRadians(lat)))) * Math.sin(angle);

  return {
    lat: Number((lat + dLat).toFixed(4)),
    lng: Number((lng + dLng).toFixed(4)),
  };
}

export function buildGoogleMapsPinUrl(lat: number, lng: number): string {
  return `https://maps.google.com/?q=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

export function buildGoogleMapsDirectionsUrl(lat: number, lng: number): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${lat.toFixed(6)},${lng.toFixed(6)}`;
}

/**
 * Resolves a human-entered city name (English or Georgian) to approximate region coordinates
 * so foster listings appear in the right city instead of defaulting to central Tbilisi.
 */
export function getCityCoordinates(city: string): [number, number] {
  const normalized = city.trim().toLowerCase();
  if (!normalized) return DEFAULT_CENTER;
  const match = REGION_PRESETS.find(
    (preset) =>
      normalized.includes(preset.id) ||
      normalized.includes(preset.labelEn.toLowerCase()) ||
      normalized.includes(preset.labelKa.toLowerCase()),
  );
  return match ? [match.lat, match.lng] : DEFAULT_CENTER;
}
