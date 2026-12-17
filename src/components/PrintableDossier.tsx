import React from 'react';
import { useI18n } from '../i18n';
import type { DogPassport } from '../types/domain';
import { buildGoogleMapsPinUrl } from '../utils/geo';

interface PrintableDossierProps {
  dog: DogPassport | null;
}

export function PrintableDossier({
  dog,
}: PrintableDossierProps): React.ReactElement | null {
  const { lang, t } = useI18n();
  if (!dog) return null;

  const pinUrl = buildGoogleMapsPinUrl(dog.lat, dog.lng);

  return (
    <section className="print-only-dossier mx-auto max-w-2xl p-6 text-slate-900">
      <div className="flex items-center gap-3 border-b-2 border-slate-900 pb-3">
        <img
          src="/icons/logo.png"
          alt="SafePaws GE"
          className="h-12 w-12 rounded-xl object-cover"
        />
        <div>
          <h1 className="text-xl font-extrabold">{t.dogs.dossier.title}</h1>
          <p className="mt-0.5 text-xs text-slate-600">
            {t.dogs.dossier.generatedAt}: {new Date().toLocaleString()} ·
            Record updated: {new Date(dog.updatedAt).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Print up to both photos (face/tag + distinctive markings/vet card) */}
      {dog.photos.length > 0 && (
        <div className="mt-4 grid grid-cols-2 gap-3">
          {dog.photos.slice(0, 2).map((src, idx) => (
            <img
              key={idx}
              src={src}
              alt={`${dog.name[lang]} photo ${idx + 1}`}
              className="h-44 w-full rounded-lg border border-slate-300 object-cover"
            />
          ))}
        </div>
      )}

      <div className="mt-4 space-y-2 text-sm">
        <h2 className="text-2xl font-extrabold">
          {dog.name.ka} / {dog.name.en}
        </h2>
        <p>
          <strong>{t.dogs.form.earTag}:</strong>{' '}
          <span className="font-mono font-bold">{dog.earTagId}</span>
          {dog.microchipId ? ` · Microchip: ${dog.microchipId}` : ''}
        </p>
        <p>
          <strong>{t.dogs.form.district}:</strong> {dog.city}, {dog.district}
        </p>
        <p>
          <strong>{t.dogs.dossier.coordinates}:</strong>{' '}
          <span className="font-mono">
            {dog.lat.toFixed(5)}, {dog.lng.toFixed(5)}
          </span>{' '}
          ({pinUrl})
        </p>
        <p>
          <strong>{t.dogs.form.statusLabel}:</strong>{' '}
          {t.dogs.statuses[dog.status]}
        </p>
        <p>
          <strong>{t.dogs.form.tierLabel}:</strong>{' '}
          {t.dogs.tiers[dog.behavioralTier]}
        </p>
      </div>

      {dog.distinctiveMarks && (
        <div className="mt-4 rounded-lg border-2 border-slate-800 bg-slate-50 p-3 text-sm">
          <p className="font-extrabold">{t.dogs.distinctiveMarksLabel}</p>
          <p className="mt-1">{dog.distinctiveMarks}</p>
          <p className="mt-1 text-xs text-slate-600">
            {t.dogs.dossier.antiTamperNotice}
          </p>
        </div>
      )}

      <div className="mt-4 rounded-lg border border-slate-300 p-3 text-sm">
        <p className="font-bold">{t.dogs.dossier.medicalFlags}</p>
        <p className="mt-1">
          {t.dogs.vaccinated}: {dog.vaccinated ? 'YES' : 'NO'} ·{' '}
          {t.dogs.sterilized}: {dog.sterilized ? 'YES' : 'NO'} ·{' '}
          {t.dogs.needsMedical}: {dog.needsMedicalCare ? 'YES' : 'NO'}
        </p>
        {(dog.vetClinicName || dog.sterilizationDate) && (
          <p className="mt-1 text-xs">
            <strong>{t.dogs.vetRecordLabel}:</strong>{' '}
            {[dog.vetClinicName, dog.sterilizationDate]
              .filter(Boolean)
              .join(' · ')}
          </p>
        )}
      </div>

      <div className="mt-4 space-y-1 text-sm">
        <p className="font-bold">{t.dogs.form.notesKa}</p>
        <p>{dog.notes.ka}</p>
        <p className="mt-2 font-bold">{t.dogs.form.notesEn}</p>
        <p>{dog.notes.en}</p>
      </div>

      {dog.externalVideoUrl && (
        <div className="mt-4 rounded-lg border border-slate-300 p-3 text-xs">
          <p className="font-bold">{t.dogs.dossier.videoProof}</p>
          <p className="mt-1 break-all font-mono">{dog.externalVideoUrl}</p>
        </div>
      )}

      <p className="mt-6 border-t border-slate-300 pt-2 text-[11px] text-slate-500">
        {t.dogs.dossier.footerNote}
      </p>
    </section>
  );
}
