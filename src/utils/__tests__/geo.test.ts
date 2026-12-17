import { describe, expect, it } from 'vitest';
import {
  buildGoogleMapsPinUrl,
  DEFAULT_CENTER,
  getCityCoordinates,
  haversineKm,
  jitterCoordinates,
} from '../geo';

describe('geo helpers', () => {
  it('calculates haversine distance accurately', () => {
    const dist = haversineKm(41.7151, 44.8271, 41.7151, 44.8271);
    expect(dist).toBe(0);

    // Tbilisi to Batumi ~260–280 km straight line
    const tbilisiToBatumi = haversineKm(41.7151, 44.8271, 41.6168, 41.6367);
    expect(tbilisiToBatumi).toBeGreaterThan(250);
    expect(tbilisiToBatumi).toBeLessThan(290);
  });

  it('jitters coordinates by ~0.5 to 1.0 km for foster privacy', () => {
    const baseLat = 41.721;
    const baseLng = 44.756;
    const jittered = jitterCoordinates(baseLat, baseLng, 'foster-1');
    const offsetKm = haversineKm(baseLat, baseLng, jittered.lat, jittered.lng);
    expect(offsetKm).toBeGreaterThan(0.45);
    expect(offsetKm).toBeLessThan(1.05);
  });

  it('formats Google Maps pin URL', () => {
    expect(buildGoogleMapsPinUrl(41.7151, 44.8271)).toBe(
      'https://maps.google.com/?q=41.715100,44.827100',
    );
  });

  it('resolves Georgian and English city names to regional coordinates', () => {
    expect(getCityCoordinates('Batumi')).toEqual([41.6168, 41.6367]);
    expect(getCityCoordinates('ქუთაისი')).toEqual([42.2679, 42.6946]);
    expect(getCityCoordinates('Unknown Village')).toEqual(DEFAULT_CENTER);
  });
});
