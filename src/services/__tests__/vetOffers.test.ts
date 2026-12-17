// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import {
  createVetOffer,
  listVetOffers,
  reportVetOfferEnded,
  toggleVetOfferActive,
} from '../dataService';

describe('vetOffers service (mock mode)', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('rejects missing clinic details, missing schedule, or past validUntil dates', async () => {
    const today = new Date().toISOString().slice(0, 10);
    const missingName = await createVetOffer({
      clinicName: '  ',
      city: 'Tbilisi',
      contactPhone: '+995 599 11 22 33',
      offerType: 'free_exam',
      eligibility: 'stray_rescues',
      exclusionsKa: '',
      exclusionsEn: '',
      scheduleNoteKa: 'Mon 11:00',
      scheduleNoteEn: 'Mon 11:00',
      validUntil: today,
    });
    expect(missingName.ok).toBe(false);

    const missingSchedule = await createVetOffer({
      clinicName: 'Clinic A',
      city: 'Tbilisi',
      contactPhone: '+995 599 11 22 33',
      offerType: 'free_exam',
      eligibility: 'stray_rescues',
      exclusionsKa: '',
      exclusionsEn: '',
      scheduleNoteKa: '',
      scheduleNoteEn: '',
      validUntil: today,
    });
    expect(missingSchedule.ok).toBe(false);

    const pastDate = await createVetOffer({
      clinicName: 'Clinic A',
      city: 'Tbilisi',
      contactPhone: '+995 599 11 22 33',
      offerType: 'free_exam',
      eligibility: 'stray_rescues',
      exclusionsKa: '',
      exclusionsEn: '',
      scheduleNoteKa: 'Daily 12:00',
      scheduleNoteEn: 'Daily 12:00',
      validUntil: '2020-01-01',
    });
    expect(pastDate.ok).toBe(false);
  });

  it('creates unverified offer by default, toggles active state, and auto-hides after 3 ended reports', async () => {
    const future = new Date(Date.now() + 7 * 86_400_000)
      .toISOString()
      .slice(0, 10);

    const created = await createVetOffer({
      vetId: 'vet-tbilisi-zooplaza',
      clinicName: 'ZooPlaza Veterinary Clinic',
      city: 'Tbilisi',
      contactPhone: '+995 32 233 43 01',
      offerType: 'free_vaccination',
      eligibility: 'stray_rescues',
      exclusionsKa: 'ანალიზები ფასიანია',
      exclusionsEn: 'Lab tests billed separately',
      scheduleNoteKa: 'სამშ 11:00–13:00',
      scheduleNoteEn: 'Tue 11:00–13:00',
      validUntil: future,
    });

    expect(created.ok).toBe(true);
    if (!created.ok) return;
    expect(created.value.isVerified).toBe(false);
    expect(created.value.isActive).toBe(true);

    const paused = await toggleVetOfferActive(created.value.id, false);
    expect(paused.ok).toBe(true);
    const afterPause = await listVetOffers();
    expect(
      afterPause.find((o) => o.id === created.value.id)?.isActive,
    ).toBe(false);

    await reportVetOfferEnded(created.value.id);
    await reportVetOfferEnded(created.value.id);
    await reportVetOfferEnded(created.value.id);

    const afterFlags = await listVetOffers();
    expect(afterFlags.find((o) => o.id === created.value.id)).toBeUndefined();
  });
});
