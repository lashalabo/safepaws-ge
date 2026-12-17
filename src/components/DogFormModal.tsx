import React, { useEffect, useState } from 'react';
import {
  Camera,
  CheckCircle,
  Crosshair,
  Link2,
  Trash2,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n';
import type { UpsertDogInput } from '../services/dataService';
import type { BehavioralTier, DogPassport, DogStatus } from '../types/domain';
import { DEFAULT_CENTER } from '../utils/geo';
import { compressImageToWebP } from '../utils/imageCompression';
import { uploadCompressedPhoto } from '../utils/r2Upload';
import { validateExternalVideoLink } from '../utils/videoLinks';

interface DogFormModalProps {
  isOpen: boolean;
  initialDog: DogPassport | null;
  onSave: (input: UpsertDogInput) => Promise<{ ok: boolean; error?: string }>;
  onClose: () => void;
}

export function DogFormModal({
  isOpen,
  initialDog,
  onSave,
  onClose,
}: DogFormModalProps): React.ReactElement | null {
  const { t } = useI18n();
  const [nameKa, setNameKa] = useState('');
  const [nameEn, setNameEn] = useState('');
  const [earTagId, setEarTagId] = useState('');
  const [microchipId, setMicrochipId] = useState('');
  const [distinctiveMarks, setDistinctiveMarks] = useState('');
  const [vetClinicName, setVetClinicName] = useState('');
  const [sterilizationDate, setSterilizationDate] = useState('');
  const [city, setCity] = useState('Tbilisi');
  const [district, setDistrict] = useState('Saburtalo');
  const [lat, setLat] = useState(DEFAULT_CENTER[0]);
  const [lng, setLng] = useState(DEFAULT_CENTER[1]);
  const [photos, setPhotos] = useState<string[]>([]);
  const [photoMeta, setPhotoMeta] = useState<string[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [externalVideoUrl, setExternalVideoUrl] = useState('');
  const [videoError, setVideoError] = useState<string | null>(null);
  const [vaccinated, setVaccinated] = useState(true);
  const [sterilized, setSterilized] = useState(true);
  const [needsMedicalCare, setNeedsMedicalCare] = useState(false);
  const [urgentRescue, setUrgentRescue] = useState(false);
  const [behavioralTier, setBehavioralTier] =
    useState<BehavioralTier>('gentle_apartment');
  const [status, setStatus] = useState<DogStatus>('on_street');
  const [notesKa, setNotesKa] = useState('');
  const [notesEn, setNotesEn] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (initialDog) {
      setNameKa(initialDog.name.ka);
      setNameEn(initialDog.name.en);
      setEarTagId(initialDog.earTagId);
      setMicrochipId(initialDog.microchipId ?? '');
      setDistinctiveMarks(initialDog.distinctiveMarks ?? '');
      setVetClinicName(initialDog.vetClinicName ?? '');
      setSterilizationDate(initialDog.sterilizationDate ?? '');
      setCity(initialDog.city);
      setDistrict(initialDog.district);
      setLat(initialDog.lat);
      setLng(initialDog.lng);
      setPhotos(initialDog.photos);
      setExternalVideoUrl(initialDog.externalVideoUrl ?? '');
      setVaccinated(initialDog.vaccinated);
      setSterilized(initialDog.sterilized);
      setNeedsMedicalCare(initialDog.needsMedicalCare);
      setUrgentRescue(initialDog.urgentRescue);
      setBehavioralTier(initialDog.behavioralTier);
      setStatus(initialDog.status);
      setNotesKa(initialDog.notes.ka);
      setNotesEn(initialDog.notes.en);
    } else {
      setNameKa('');
      setNameEn('');
      setEarTagId('');
      setMicrochipId('');
      setDistinctiveMarks('');
      setVetClinicName('');
      setSterilizationDate('');
      setCity('Tbilisi');
      setDistrict('Saburtalo');
      setLat(DEFAULT_CENTER[0]);
      setLng(DEFAULT_CENTER[1]);
      setPhotos([]);
      setExternalVideoUrl('');
      setVaccinated(true);
      setSterilized(true);
      setNeedsMedicalCare(false);
      setUrgentRescue(false);
      setBehavioralTier('gentle_apartment');
      setStatus('on_street');
      setNotesKa('');
      setNotesEn('');
    }
    setPhotoMeta([]);
    setPhotoError(null);
    setVideoError(null);
    setFormError(null);
  }, [initialDog, isOpen]);

  if (!isOpen) return null;

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (photos.length >= 2) return;

    setPhotoError(null);
    setCompressing(true);
    try {
      const compressed = await compressImageToWebP(file);
      const uploaded = await uploadCompressedPhoto(
        compressed,
        earTagId || nameEn || 'dog',
      );
      if (!uploaded.ok) {
        setPhotoError(uploaded.error);
      } else {
        setPhotos((prev) => [...prev, uploaded.value]);
        const kb = Math.round(compressed.sizeBytes / 1024);
        setPhotoMeta((prev) => [
          ...prev,
          `${compressed.width}×${compressed.height} WebP (${kb} KB, EXIF stripped)`,
        ]);
      }
    } catch (err) {
      setPhotoError(
        err instanceof Error ? err.message : t.dogs.form.videoForbidden,
      );
    } finally {
      setCompressing(false);
    }
  };

  const handleFillGps = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => {
      setLat(Number(pos.coords.latitude.toFixed(5)));
      setLng(Number(pos.coords.longitude.toFixed(5)));
    });
  };

  const videoCheck = externalVideoUrl.trim()
    ? validateExternalVideoLink(externalVideoUrl)
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setVideoError(null);

    if (externalVideoUrl.trim()) {
      const validated = validateExternalVideoLink(externalVideoUrl);
      if (!validated.ok) {
        setVideoError(validated.error);
        return;
      }
    }

    if (!nameKa.trim() && !nameEn.trim()) {
      setFormError('Please provide at least one name.');
      return;
    }

    setSaving(true);
    const res = await onSave({
      id: initialDog?.id,
      nameKa: nameKa.trim() || nameEn.trim(),
      nameEn: nameEn.trim() || nameKa.trim(),
      earTagId: earTagId.trim() || 'UNTAGGED',
      microchipId: microchipId.trim() || undefined,
      distinctiveMarks: distinctiveMarks.trim() || undefined,
      vetClinicName: vetClinicName.trim() || undefined,
      sterilizationDate: sterilizationDate.trim() || undefined,
      city: city.trim() || 'Tbilisi',
      district: district.trim() || 'Saburtalo',
      lat,
      lng,
      photos,
      externalVideoUrl: externalVideoUrl.trim() || undefined,
      vaccinated,
      sterilized,
      needsMedicalCare,
      urgentRescue,
      behavioralTier,
      status,
      notesKa: notesKa.trim() || notesEn.trim(),
      notesEn: notesEn.trim() || notesKa.trim(),
    });
    setSaving(false);
    if (!res.ok) {
      setFormError(res.error ?? 'Failed to save');
      return;
    }
    onClose();
  };

  return (
    <div
      className="no-print fixed inset-0 z-[1100] flex items-end justify-center bg-slate-950/65 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[92dvh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between bg-brand-teal px-4 py-3.5 text-white">
          <h2 className="text-base font-extrabold">
            {initialDog ? t.dogs.form.editTitle : t.dogs.form.createTitle}
          </h2>
          <button
            type="button"
            aria-label={t.dogs.form.cancelBtn}
            onClick={onClose}
            className="rounded-xl p-1 text-teal-100 hover:bg-brand-teal-dark"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-3 overflow-y-auto p-4"
        >
          {formError && (
            <div className="rounded-xl bg-red-50 p-2.5 text-xs font-bold text-red-800">
              {formError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.dogs.form.nameKa}
              </label>
              <input
                type="text"
                value={nameKa}
                onChange={(e) => setNameKa(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.dogs.form.nameEn}
              </label>
              <input
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.dogs.form.earTag}
              </label>
              <input
                type="text"
                value={earTagId}
                onChange={(e) => setEarTagId(e.target.value)}
                placeholder="TB-4821"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.dogs.form.microchip}
              </label>
              <input
                type="text"
                value={microchipId}
                onChange={(e) => setMicrochipId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.dogs.form.city}
              </label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.dogs.form.district}
              </label>
              <input
                type="text"
                value={district}
                onChange={(e) => setDistrict(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none"
              />
            </div>
          </div>

          {/* GPS Coordinates */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">
                GPS ({lat.toFixed(4)}, {lng.toFixed(4)})
              </span>
              <button
                type="button"
                onClick={handleFillGps}
                className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-xs font-bold text-brand-teal ring-1 ring-slate-200 hover:bg-teal-50"
              >
                <Crosshair className="h-3.5 w-3.5" />
                <span>{t.dogs.form.useGps}</span>
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                step="0.0001"
                value={lat}
                onChange={(e) => setLat(Number(e.target.value))}
                aria-label={t.dogs.form.lat}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
              />
              <input
                type="number"
                step="0.0001"
                value={lng}
                onChange={(e) => setLng(Number(e.target.value))}
                aria-label={t.dogs.form.lng}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs"
              />
            </div>
          </div>

          {/* Photos (Max 2, Client-side EXIF-stripped WebP <150 KB) */}
          <div className="space-y-2 rounded-2xl border border-teal-200/80 bg-pastel-mint/35 p-3">
            <p className="text-xs font-bold text-slate-800">
              {t.dogs.form.photosLabel}
            </p>
            <p className="rounded-xl bg-white/90 p-2 text-[11px] font-semibold leading-relaxed text-brand-teal-dark">
              {t.dogs.form.photoGuide}
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {photos.map((src, idx) => (
                <div
                  key={`${src.slice(0, 24)}-${idx}`}
                  className="relative h-20 w-24 overflow-hidden rounded-xl border border-slate-200"
                >
                  <img
                    src={src}
                    alt={`Dog upload ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPhotos((p) => p.filter((_, i) => i !== idx));
                      setPhotoMeta((m) => m.filter((_, i) => i !== idx));
                    }}
                    className="absolute right-1 top-1 rounded-full bg-slate-900/75 p-1 text-white"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}

              {photos.length < 2 && (
                <label className="flex h-20 w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-xs font-bold text-slate-600 hover:border-brand-teal hover:text-brand-teal">
                  <Camera className="h-5 w-5" />
                  <span>{t.dogs.form.addPhoto}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
            {compressing && (
              <p className="text-xs font-semibold text-brand-teal">
                {t.dogs.form.compressing}
              </p>
            )}
            {photoMeta.map((meta, i) => (
              <p key={i} className="text-[11px] font-medium text-emerald-700">
                ✓ {meta}
              </p>
            ))}
            {photoError && (
              <p className="text-xs font-semibold text-brand-crimson">
                {photoError}
              </p>
            )}
          </div>

          {/* External Video Link (NO video file upload) */}
          <div className="space-y-1.5 rounded-2xl border border-slate-200 p-3">
            <label className="flex items-center gap-1.5 text-xs font-bold text-slate-700">
              <Link2 className="h-3.5 w-3.5 text-brand-teal" />
              <span>{t.dogs.form.videoLinkLabel}</span>
            </label>
            <p className="text-[11px] text-slate-500">
              {t.dogs.form.videoForbidden}
            </p>
            <input
              type="url"
              value={externalVideoUrl}
              onChange={(e) => {
                setExternalVideoUrl(e.target.value);
                setVideoError(null);
              }}
              placeholder={t.dogs.form.videoLinkPlaceholder}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none"
            />
            {videoCheck?.ok && (
              <p className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                <CheckCircle className="h-3.5 w-3.5" />
                <span>
                  {t.dogs.form.videoValid}: {videoCheck.value.label}
                </span>
              </p>
            )}
            {(videoError || (videoCheck && !videoCheck.ok)) && (
              <p className="text-xs font-semibold text-brand-crimson">
                {videoError ?? (!videoCheck?.ok ? videoCheck?.error : '')}
              </p>
            )}
          </div>

          {/* Permanent Distinctive Markings & Vet Record (Anti-Tag-Removal Proof) */}
          <div className="space-y-2.5 rounded-2xl border border-amber-200/80 bg-pastel-cream/70 p-3">
            <div>
              <label className="mb-1 block text-xs font-extrabold text-amber-950">
                {t.dogs.form.distinctiveMarks}
              </label>
              <input
                type="text"
                value={distinctiveMarks}
                onChange={(e) => setDistinctiveMarks(e.target.value)}
                placeholder={t.dogs.form.distinctiveMarksPlaceholder}
                className="w-full rounded-xl border border-amber-200 bg-white px-3 py-2 text-xs focus:border-brand-teal focus:outline-none"
              />
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700">
                  {t.dogs.form.vetClinicName}
                </label>
                <input
                  type="text"
                  value={vetClinicName}
                  onChange={(e) => setVetClinicName(e.target.value)}
                  placeholder={t.dogs.form.vetClinicPlaceholder}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-brand-teal focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-[11px] font-bold text-slate-700">
                  {t.dogs.form.sterilizationDate}
                </label>
                <input
                  type="date"
                  value={sterilizationDate}
                  onChange={(e) => setSterilizationDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-brand-teal focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Medical & Rescue Flags */}
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-800">
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5">
              <input
                type="checkbox"
                checked={vaccinated}
                onChange={(e) => setVaccinated(e.target.checked)}
                className="h-4 w-4 accent-brand-teal"
              />
              <span>{t.dogs.vaccinated}</span>
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5">
              <input
                type="checkbox"
                checked={sterilized}
                onChange={(e) => setSterilized(e.target.checked)}
                className="h-4 w-4 accent-brand-teal"
              />
              <span>{t.dogs.sterilized}</span>
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 p-2.5">
              <input
                type="checkbox"
                checked={needsMedicalCare}
                onChange={(e) => setNeedsMedicalCare(e.target.checked)}
                className="h-4 w-4 accent-brand-amber"
              />
              <span>{t.dogs.needsMedical}</span>
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-2.5 text-amber-950">
              <input
                type="checkbox"
                checked={urgentRescue}
                onChange={(e) => setUrgentRescue(e.target.checked)}
                className="h-4 w-4 accent-brand-amber"
              />
              <span>{t.dogs.urgentRescue}</span>
            </label>
          </div>

          {/* Behavioral Tier & Status */}
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.dogs.form.tierLabel}
              </label>
              <select
                value={behavioralTier}
                onChange={(e) =>
                  setBehavioralTier(e.target.value as BehavioralTier)
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="gentle_apartment">
                  {t.dogs.tiers.gentle_apartment}
                </option>
                <option value="shy_enclosed_yard">
                  {t.dogs.tiers.shy_enclosed_yard}
                </option>
                <option value="needs_trainer">
                  {t.dogs.tiers.needs_trainer}
                </option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.dogs.form.statusLabel}
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as DogStatus)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="on_street">{t.dogs.statuses.on_street}</option>
                <option value="in_temporary_foster">
                  {t.dogs.statuses.in_temporary_foster}
                </option>
                <option value="adopted">{t.dogs.statuses.adopted}</option>
                <option value="taken_to_shelter_missing">
                  {t.dogs.statuses.taken_to_shelter_missing}
                </option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.dogs.form.notesKa}
              </label>
              <textarea
                rows={2}
                value={notesKa}
                onChange={(e) => setNotesKa(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-slate-700">
                {t.dogs.form.notesEn}
              </label>
              <textarea
                rows={2}
                value={notesEn}
                onChange={(e) => setNotesEn(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-300 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-50"
            >
              {t.dogs.form.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={saving || compressing}
              className="flex-[2] rounded-xl bg-brand-teal py-2.5 text-sm font-extrabold text-white hover:bg-brand-teal-dark disabled:opacity-50"
            >
              {t.dogs.form.saveBtn}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
