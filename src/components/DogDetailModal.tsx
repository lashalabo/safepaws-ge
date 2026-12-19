import React, { useState } from 'react';
import {
  Edit3,
  ExternalLink,
  MapPin,
  PlayCircle,
  Printer,
  Share2,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n';
import type { DogPassport } from '../types/domain';
import { buildGoogleMapsPinUrl } from '../utils/geo';
import { formatDogShareMessage, shareOrCopy } from '../utils/share';
import { validateExternalVideoLink } from '../utils/videoLinks';

interface DogDetailModalProps {
  dog: DogPassport | null;
  onEdit: (dog: DogPassport) => void;
  onPrintDossier: (dog: DogPassport) => void;
  onClose: () => void;
}

export function DogDetailModal({
  dog,
  onEdit,
  onPrintDossier,
  onClose,
}: DogDetailModalProps): React.ReactElement | null {
  const { lang, t } = useI18n();
  const [shareToast, setShareToast] = useState(false);
  if (!dog) return null;

  const handleSharePassport = async () => {
    const res = await shareOrCopy(
      formatDogShareMessage(dog),
      `${dog.name[lang]} (${dog.earTagId})`,
    );
    if (res !== 'failed') {
      setShareToast(true);
      window.setTimeout(() => setShareToast(false), 2600);
    }
  };

  const videoInfo = dog.externalVideoUrl
    ? validateExternalVideoLink(dog.externalVideoUrl)
    : null;

  return (
    <div
      className="no-print fixed inset-0 z-[1100] flex items-end justify-center bg-slate-950/65 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900">
              {dog.name[lang]}
            </h2>
            <p className="font-mono text-xs font-bold text-brand-teal">
              {t.map.dogPopup.earTag}: {dog.earTagId}
              {dog.microchipId ? ` · #${dog.microchipId}` : ''}
            </p>
          </div>
          <button
            type="button"
            aria-label={t.foster.chat.closeBtn}
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-500 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-3.5 overflow-y-auto p-4">
          {dog.photos.length > 0 && (
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {dog.photos.map((photo, idx) => (
                <img
                  key={idx}
                  src={photo}
                  alt={dog.name[lang]}
                  className="h-44 w-full rounded-2xl border border-slate-200 object-cover"
                />
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 text-xs font-bold">
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-slate-800">
              {t.dogs.statuses[dog.status]}
            </span>
            <span className="rounded-full bg-teal-50 px-2.5 py-1 text-brand-teal">
              {t.dogs.tiers[dog.behavioralTier]}
            </span>
            {dog.vaccinated && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t.dogs.vaccinated}
              </span>
            )}
            {dog.sterilized && (
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-emerald-800">
                ✓ {t.dogs.sterilized}
              </span>
            )}
            {dog.needsMedicalCare && (
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-amber-900">
                {t.dogs.needsMedical}
              </span>
            )}
          </div>

          <p className="rounded-2xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-800">
            {dog.notes[lang]}
          </p>

          {(dog.distinctiveMarks || dog.vetClinicName || dog.sterilizationDate) && (
            <div className="space-y-1.5 rounded-2xl border border-amber-200 bg-pastel-cream/70 p-3 text-xs">
              {dog.distinctiveMarks && (
                <div>
                  <span className="block font-extrabold text-amber-950">
                    {t.dogs.distinctiveMarksLabel}:
                  </span>
                  <span className="text-slate-800">{dog.distinctiveMarks}</span>
                </div>
              )}
              {(dog.vetClinicName || dog.sterilizationDate) && (
                <div className="text-slate-700">
                  <span className="font-bold">{t.dogs.vetRecordLabel}: </span>
                  {[dog.vetClinicName, dog.sterilizationDate]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              )}
            </div>
          )}

          {dog.isApproxLocation || dog.status === 'on_street' ? (
            <div className="flex items-center gap-2 rounded-2xl border border-teal-200/80 bg-pastel-mint/55 px-3.5 py-2.5 text-xs font-bold text-slate-700">
              <MapPin className="h-4 w-4 shrink-0 text-brand-teal" />
              <span>
                {dog.city}, {dog.district} — {t.dogs.approxLocationNote}
              </span>
            </div>
          ) : (
            <a
              href={buildGoogleMapsPinUrl(dog.lat, dog.lng)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              <span className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-brand-teal" />
                {dog.city}, {dog.district} ({dog.lat.toFixed(4)},{' '}
                {dog.lng.toFixed(4)})
              </span>
              <ExternalLink className="h-4 w-4 text-slate-400" />
            </a>
          )}

          {videoInfo?.ok && (
            <a
              href={videoInfo.value.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between rounded-2xl border border-teal-200 bg-teal-50 px-3.5 py-3 text-xs font-extrabold text-teal-950 hover:bg-teal-100"
            >
              <span className="flex items-center gap-2">
                <PlayCircle className="h-5 w-5 text-brand-teal" />
                <span>
                  {t.dogs.externalVideoBtn} ({videoInfo.value.label})
                </span>
              </span>
              <ExternalLink className="h-4 w-4" />
            </a>
          )}
        </div>

        {shareToast && (
          <div className="bg-slate-800 px-3 py-1.5 text-center text-xs font-bold text-white">
            {t.dogs.passportCopiedToast}
          </div>
        )}

        <div className="flex flex-wrap gap-2 border-t border-slate-200 bg-slate-50 p-3">
          <button
            type="button"
            onClick={() => onEdit(dog)}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-800 hover:bg-slate-100"
          >
            <Edit3 className="h-4 w-4" />
            <span>{t.dogs.editBtn}</span>
          </button>
          <button
            type="button"
            onClick={handleSharePassport}
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-teal-200 bg-pastel-mint px-3 py-2.5 text-xs font-extrabold text-brand-teal-dark hover:bg-teal-100"
          >
            <Share2 className="h-4 w-4" />
            <span>{t.dogs.sharePassportBtn}</span>
          </button>
          <button
            type="button"
            onClick={() => onPrintDossier(dog)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-teal px-4 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-brand-teal-dark"
          >
            <Printer className="h-4 w-4" />
            <span>{t.dogs.exportDossierBtn}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
