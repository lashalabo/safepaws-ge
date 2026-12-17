import React, { useEffect, useState } from 'react';
import { AlertOctagon, Crosshair, MapPin, X } from 'lucide-react';
import { useI18n } from '../i18n';
import type { DogPassport } from '../types/domain';
import { getAlertCooldownRemainingMs } from '../utils/session';

interface QuickAlertModalProps {
  isOpen: boolean;
  pinCoords: { lat: number; lng: number };
  gpsCoords: { lat: number; lng: number } | null;
  locatingGps?: boolean;
  gpsDenied?: boolean;
  onRequestGps?: () => void;
  dogs: DogPassport[];
  onSubmit: (payload: {
    lat: number;
    lng: number;
    witnessesNeeded: boolean;
    note: string;
    linkedDogId?: string;
    sourcePostUrl?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onClose: () => void;
}

export function QuickAlertModal({
  isOpen,
  pinCoords,
  gpsCoords,
  locatingGps = false,
  gpsDenied = false,
  onRequestGps,
  dogs,
  onSubmit,
  onClose,
}: QuickAlertModalProps): React.ReactElement | null {
  const { lang, t } = useI18n();
  const [useGps, setUseGps] = useState(Boolean(gpsCoords));
  const [witnessesNeeded, setWitnessesNeeded] = useState(true);
  const [note, setNote] = useState('');
  const [linkedDogId, setLinkedDogId] = useState('');
  const [sourcePostUrl, setSourcePostUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setUseGps(Boolean(gpsCoords));
      setErrorMsg(null);
    }
  }, [gpsCoords, isOpen]);

  const handleUseGpsClick = () => {
    if (gpsCoords) {
      setUseGps(true);
      return;
    }
    onRequestGps?.();
  };

  if (!isOpen) return null;

  const cooldownMs = getAlertCooldownRemainingMs();
  const cooldownMins = Math.ceil(cooldownMs / 60_000);
  const chosenCoords = useGps && gpsCoords ? gpsCoords : pinCoords;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await onSubmit({
      lat: chosenCoords.lat,
      lng: chosenCoords.lng,
      witnessesNeeded,
      note,
      linkedDogId: linkedDogId || undefined,
      sourcePostUrl: sourcePostUrl.trim() || undefined,
    });
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Error posting alert');
      return;
    }
    setNote('');
    setLinkedDogId('');
    setSourcePostUrl('');
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-[1100] flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[88dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex shrink-0 items-center justify-between bg-brand-crimson px-4 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <AlertOctagon className="h-5 w-5" />
            <div>
              <h2 className="text-base font-extrabold leading-tight">
                {t.map.quickAlertModal.title}
              </h2>
              <p className="text-[11px] text-red-100">
                {t.map.quickAlertModal.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label={t.map.quickAlertModal.cancel}
            onClick={onClose}
            className="rounded-xl p-1 text-red-100 hover:bg-red-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-3.5 overflow-y-auto p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          {cooldownMs > 0 && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
              <p className="font-bold">{t.map.quickAlertModal.cooldownTitle}</p>
              <p className="mt-0.5">
                {t.map.quickAlertModal.cooldownBody} {cooldownMins} min.
              </p>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-2.5 text-xs font-semibold text-red-800">
              {errorMsg}
            </div>
          )}

          <div>
            <p className="mb-1.5 text-xs font-bold text-slate-700">
              {t.map.quickAlertModal.locationLabel}
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={locatingGps}
                onClick={handleUseGpsClick}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  useGps && gpsCoords
                    ? 'border-brand-teal bg-teal-50 text-brand-teal'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-brand-teal/60 disabled:opacity-60'
                }`}
              >
                <Crosshair className={`h-4 w-4 ${locatingGps ? 'animate-spin' : ''}`} />
                <span>{locatingGps ? t.map.locating : t.map.quickAlertModal.useGps}</span>
              </button>
              <button
                type="button"
                onClick={() => setUseGps(false)}
                className={`flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  !useGps || !gpsCoords
                    ? 'border-brand-teal bg-teal-50 text-brand-teal'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
              >
                <MapPin className="h-4 w-4" />
                <span>{t.map.quickAlertModal.useMapCenter}</span>
              </button>
            </div>
            {gpsDenied && !gpsCoords && (
              <p className="mt-1 text-[11px] font-medium text-amber-700">
                {t.map.gpsDeniedHint}
              </p>
            )}
            <p className="mt-1 font-mono text-[11px] text-slate-500">
              {chosenCoords.lat.toFixed(5)}, {chosenCoords.lng.toFixed(5)}
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-red-200 bg-red-50/70 p-3">
            <input
              type="checkbox"
              checked={witnessesNeeded}
              onChange={(e) => setWitnessesNeeded(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-red-300 text-brand-crimson focus:ring-brand-crimson"
            />
            <div>
              <span className="block text-xs font-extrabold text-red-950">
                {t.map.quickAlertModal.witnessToggle}
              </span>
              <span className="block text-[11px] text-red-800">
                {t.map.quickAlertModal.witnessHint}
              </span>
            </div>
          </label>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              {t.map.quickAlertModal.noteLabel}
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder={t.map.quickAlertModal.notePlaceholder}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              {t.map.quickAlertModal.linkDogLabel}
            </label>
            <select
              value={linkedDogId}
              onChange={(e) => setLinkedDogId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-teal focus:outline-none"
            >
              <option value="">{t.map.quickAlertModal.noDogLinked}</option>
              {dogs.map((dog) => (
                <option key={dog.id} value={dog.id}>
                  {dog.name[lang]} ({dog.earTagId}) — {dog.district}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              {t.map.quickAlertModal.sourcePostLabel}
            </label>
            <input
              type="url"
              value={sourcePostUrl}
              onChange={(e) => setSourcePostUrl(e.target.value)}
              placeholder={t.map.quickAlertModal.sourcePostPlaceholder}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-brand-teal focus:outline-none"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              {t.map.quickAlertModal.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting || cooldownMs > 0}
              className="flex-[2] rounded-xl bg-brand-crimson px-4 py-2.5 text-sm font-extrabold text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
            >
              {submitting
                ? t.map.quickAlertModal.submitting
                : t.map.quickAlertModal.submitBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
