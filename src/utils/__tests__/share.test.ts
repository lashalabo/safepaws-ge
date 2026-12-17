import { describe, expect, it } from 'vitest';
import type { CaptureAlert, DogPassport } from '../../types/domain';
import { formatAlertShareMessage } from '../share';

describe('formatAlertShareMessage', () => {
  it('formats bilingual alert text with Google Maps pin, linked ear-tag, and legal safety note', () => {
    const alert: CaptureAlert = {
      id: 'alert-1',
      lat: 41.7245,
      lng: 44.772,
      witnessesNeeded: true,
      note: 'White van AA-123-BB near Pekini Ave',
      linkedDogId: 'dog-1',
      responderCount: 2,
      hasResponded: false,
      createdAt: '2026-12-17T08:30:00.000Z',
      expiresAt: '2026-12-17T10:30:00.000Z',
    };

    const dog: DogPassport = {
      id: 'dog-1',
      name: { ka: 'ბუბა', en: 'Buba' },
      earTagId: 'TB-4821',
      district: 'Saburtalo',
      city: 'Tbilisi',
      lat: 41.7241,
      lng: 44.7708,
      photos: [],
      vaccinated: true,
      sterilized: true,
      needsMedicalCare: false,
      urgentRescue: false,
      behavioralTier: 'gentle_apartment',
      status: 'on_street',
      notes: { ka: '', en: '' },
      updatedAt: '2026-12-17T08:00:00.000Z',
    };

    const msg = formatAlertShareMessage(alert, dog);
    expect(msg).toContain('https://maps.google.com/?q=41.724500,44.772000');
    expect(msg).toContain('WITNESSES NEEDED TO FILM');
    expect(msg).toContain('TB-4821');
    expect(msg).toContain('White van AA-123-BB near Pekini Ave');
    expect(msg).toContain('2,000 ₾');
  });
});
