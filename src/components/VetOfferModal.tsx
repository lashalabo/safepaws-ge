import React, { useEffect, useState } from 'react';
import { HeartHandshake, ShieldAlert, X } from 'lucide-react';
import { useI18n } from '../i18n';
import type { CreateVetOfferInput } from '../services/dataService';
import { isMockMode } from '../services/supabaseClient';
import type { VetEligibility, VetEntry, VetOfferType } from '../types/domain';

interface VetOfferModalProps {
  isOpen: boolean;
  vets: VetEntry[];
  isSignedIn: boolean;
  onOpenAuth: () => void;
  onSubmit: (
    input: CreateVetOfferInput,
  ) => Promise<{ ok: boolean; error?: string }>;
  onClose: () => void;
}

function defaultValidUntilDate(): string {
  return new Date(Date.now() + 14 * 86_400_000).toISOString().slice(0, 10);
}

function maxValidUntilDate(): string {
  return new Date(Date.now() + 60 * 86_400_000).toISOString().slice(0, 10);
}

/**
 * Modal form allowing clinics to submit structured free-care or discount
 * campaigns with eligibility, exclusions, schedule limits, and auto-expiry.
 */
export function VetOfferModal({
  isOpen,
  vets,
  isSignedIn,
  onOpenAuth,
  onSubmit,
  onClose,
}: VetOfferModalProps): React.ReactElement | null {
  const { lang, t } = useI18n();
  const [selectedVetId, setSelectedVetId] = useState('');
  const [clinicName, setClinicName] = useState('');
  const [city, setCity] = useState('Tbilisi');
  const [contactPhone, setContactPhone] = useState('');
  const [offerType, setOfferType] = useState<VetOfferType>('free_vaccination');
  const [eligibility, setEligibility] =
    useState<VetEligibility>('stray_rescues');
  const [scheduleNote, setScheduleNote] = useState('');
  const [exclusions, setExclusions] = useState('');
  const [validUntil, setValidUntil] = useState(defaultValidUntilDate);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg(null);
      setValidUntil(defaultValidUntilDate());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const today = new Date().toISOString().slice(0, 10);
  const requiresAuth = !isMockMode() && !isSignedIn;

  const handleSelectDirectoryClinic = (vetId: string) => {
    setSelectedVetId(vetId);
    const match = vets.find((v) => v.id === vetId);
    if (match) {
      setClinicName(match.name[lang]);
      setCity(match.city);
      setContactPhone(match.phone);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (requiresAuth) {
      onOpenAuth();
      return;
    }

    setSubmitting(true);
    const res = await onSubmit({
      vetId: selectedVetId || undefined,
      clinicName,
      city,
      contactPhone,
      offerType,
      eligibility,
      exclusionsKa: exclusions,
      exclusionsEn: exclusions,
      scheduleNoteKa: scheduleNote,
      scheduleNoteEn: scheduleNote,
      validUntil,
    });
    setSubmitting(false);

    if (!res.ok) {
      setErrorMsg(res.error ?? 'Failed to submit clinic offer');
      return;
    }

    setSelectedVetId('');
    setClinicName('');
    setContactPhone('');
    setScheduleNote('');
    setExclusions('');
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-[1100] flex items-end justify-center bg-slate-900/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between bg-brand-teal px-4 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <HeartHandshake className="h-5 w-5" />
            <h2 className="text-base font-extrabold">
              {t.vets.offerForm.title}
            </h2>
          </div>
          <button
            type="button"
            aria-label={t.vets.offerForm.cancelBtn}
            onClick={onClose}
            className="rounded-xl p-1 text-teal-100 hover:bg-brand-teal-dark"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-3 overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
        >
          <div className="flex items-start gap-2 rounded-2xl border border-amber-200 bg-pastel-peach p-3 text-xs font-medium text-amber-950">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <p>{t.vets.offerForm.verifyNotice}</p>
          </div>

          {requiresAuth && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-sky-200 bg-pastel-sky p-3 text-xs text-sky-950">
              <p className="font-semibold">{t.vets.offerForm.authNotice}</p>
              <button
                type="button"
                onClick={onOpenAuth}
                className="rounded-xl bg-brand-teal px-3 py-1.5 text-xs font-extrabold text-white shadow-sm hover:bg-brand-teal-dark"
              >
                {t.vets.offerForm.signInBtn}
              </button>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl bg-pastel-rose p-2.5 text-xs font-bold text-rose-900">
              {errorMsg}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              {t.vets.offerForm.selectClinicLabel}
            </label>
            <select
              value={selectedVetId}
              onChange={(e) => handleSelectDirectoryClinic(e.target.value)}
              className="w-full rounded-xl border border-purple-100 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700"
            >
              <option value="">{t.vets.offerForm.customClinicOption}</option>
              {vets.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.city} — {v.name[lang]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.vets.offerForm.clinicNameLabel} *
              </label>
              <input
                type="text"
                required
                value={clinicName}
                onChange={(e) => setClinicName(e.target.value)}
                placeholder={t.vets.offerForm.clinicNamePlaceholder}
                className="w-full rounded-xl border border-purple-100 bg-brand-bg px-3 py-2 text-sm focus:border-brand-teal focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.vets.offerForm.phoneLabel} *
              </label>
              <input
                type="tel"
                required
                value={contactPhone}
                onChange={(e) => setContactPhone(e.target.value)}
                placeholder="+995 5xx xx xx xx"
                className="w-full rounded-xl border border-purple-100 bg-brand-bg px-3 py-2 text-sm focus:border-brand-teal focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.vets.offerForm.cityLabel}
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-purple-100 bg-brand-bg px-3 py-2 text-sm focus:border-brand-teal focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.vets.offerForm.validUntilLabel} *
              </label>
              <input
                type="date"
                required
                min={today}
                max={maxValidUntilDate()}
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className="w-full rounded-xl border border-purple-100 bg-brand-bg px-3 py-2 text-sm focus:border-brand-teal focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.vets.offerForm.offerTypeLabel}
              </label>
              <select
                value={offerType}
                onChange={(e) => setOfferType(e.target.value as VetOfferType)}
                className="w-full rounded-xl border border-purple-100 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700"
              >
                <option value="free_vaccination">
                  {t.vets.offerTypes.free_vaccination}
                </option>
                <option value="free_exam">
                  {t.vets.offerTypes.free_exam}
                </option>
                <option value="free_sterilization">
                  {t.vets.offerTypes.free_sterilization}
                </option>
                <option value="rescue_discount">
                  {t.vets.offerTypes.rescue_discount}
                </option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.vets.offerForm.eligibilityLabel}
              </label>
              <select
                value={eligibility}
                onChange={(e) =>
                  setEligibility(e.target.value as VetEligibility)
                }
                className="w-full rounded-xl border border-purple-100 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700"
              >
                <option value="stray_rescues">
                  {t.vets.eligibilities.stray_rescues}
                </option>
                <option value="ear_tagged_only">
                  {t.vets.eligibilities.ear_tagged_only}
                </option>
                <option value="all_dogs">{t.vets.eligibilities.all_dogs}</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              {t.vets.offerForm.scheduleLabel} *
            </label>
            <textarea
              rows={2}
              required
              value={scheduleNote}
              onChange={(e) => setScheduleNote(e.target.value)}
              placeholder={t.vets.offerForm.schedulePlaceholder}
              className="w-full rounded-xl border border-purple-100 bg-brand-bg px-3 py-2 text-sm focus:border-brand-teal focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              {t.vets.offerForm.exclusionsLabel}
            </label>
            <input
              type="text"
              value={exclusions}
              onChange={(e) => setExclusions(e.target.value)}
              placeholder={t.vets.offerForm.exclusionsPlaceholder}
              className="w-full rounded-xl border border-purple-100 bg-brand-bg px-3 py-2 text-sm focus:border-brand-teal focus:bg-white focus:outline-none"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-2xl border border-purple-100 py-2.5 text-xs font-bold text-slate-700"
            >
              {t.vets.offerForm.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-[1.6] rounded-2xl bg-brand-teal py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-brand-teal-dark disabled:opacity-60"
            >
              {t.vets.offerForm.submitBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
