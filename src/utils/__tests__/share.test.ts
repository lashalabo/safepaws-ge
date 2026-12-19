import { describe, expect, it } from 'vitest';
import type { CaptureAlert, DogPassport } from '../../types/domain';
import { formatAlertShareMessage, formatDogShareMessage } from '../share';

describe('formatAlertShareMessage', () => {
  it('formats bilingual alert text with Google Maps pin, deep link, linked ear-tag, and legal safety note', () => {
    const alert: CaptureAlert = {
      id: 'alert-1',
      lat: 41.7245,
      lng: 44.772,
      witnessesNeeded: true,
      note: 'White van AA-123-BB near Pekini Ave',
      linkedDogId: 'dog-1',
      sourcePostUrl: 'https://www.facebook.com/groups/tbilisidogs/posts/12345',
      resolutionStatus: 'active',
      responderCount: 2,
      hasResponded: false,
      createdAt: '2026-12-17T08:30:00.000Z',
      expiresAt: '2026-12-17T10:30:00.000Z',
    };

    const dog: DogPassport = {
      id: 'dog-1',
      name: { ka: 'ბუბა', en: 'Buba' },
      earTagId: 'TB-4821',
      distinctiveMarks: 'White chest patch',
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
    expect(msg).toContain('/#alert=alert-1');
    expect(msg).toContain('WITNESSES NEEDED TO FILM');
    expect(msg).toContain('TB-4821');
    expect(msg).toContain('https://www.facebook.com/groups/tbilisidogs/posts/12345');
    expect(msg).toContain('2,000 ₾');

    const resolvedMsg = formatAlertShareMessage(
      { ...alert, resolutionStatus: 'dog_safe_indoors' },
      dog,
    );
    expect(resolvedMsg).toContain('DOG SAFE INDOORS');

    const dogMsg = formatDogShareMessage(dog);
    expect(dogMsg).toContain('/#dog=dog-1');
    expect(dogMsg).toContain('White chest patch');
    expect(dogMsg).toContain('TB-4821');
    // Street dog exact coordinates must never leak in public share text
    expect(dogMsg).not.toContain('maps.google.com');
  });
});
