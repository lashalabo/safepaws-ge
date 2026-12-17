import React, { useState } from 'react';
import {
  BadgeCheck,
  Copy,
  HeartHandshake,
  Home,
  MessageCircle,
  Plus,
  Shield,
  X,
} from 'lucide-react';
import { FosterChatModal } from '../components/FosterChatModal';
import { useI18n } from '../i18n';
import type { CreateFosterInput } from '../services/dataService';
import type {
  FenceSecurity,
  PublicFosterHost,
  SponsorshipNeed,
} from '../types/domain';
import { getCityCoordinates } from '../utils/geo';
import { copyText } from '../utils/share';

interface FosterScreenProps {
  fosters: PublicFosterHost[];
  sponsorships: SponsorshipNeed[];
  onCreateFoster: (
    input: CreateFosterInput,
  ) => Promise<{ ok: boolean; error?: string }>;
  onPledge: (sponsorshipId: string) => Promise<void>;
}

export function FosterScreen({
  fosters,
  sponsorships,
  onCreateFoster,
  onPledge,
}: FosterScreenProps): React.ReactElement {
  const { lang, t } = useI18n();
  const [subTab, setSubTab] = useState<'space' | 'sponsor'>('space');
  const [chatTarget, setChatTarget] = useState<PublicFosterHost | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);

  const [displayName, setDisplayName] = useState('');
  const [city, setCity] = useState('Tbilisi');
  const [neighborhood, setNeighborhood] = useState('');
  const [capacityDogs, setCapacityDogs] = useState(1);
  const [fenceSecurity, setFenceSecurity] =
    useState<FenceSecurity>('fully_fenced');
  const [supportKa, setSupportKa] = useState('');
  const [supportEn, setSupportEn] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const handleCopyIban = async (iban: string) => {
    const clean = iban.replace(/\s*\(PLACEHOLDER\)/i, '').trim();
    const res = await copyText(clean);
    if (res === 'copied') {
      showToast(t.foster.sponsor.copiedIban);
    }
  };

  const handleSubmitFoster = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!displayName.trim() || !neighborhood.trim()) {
      setFormError(t.foster.spaceForm.requiredError);
      return;
    }
    const [cityLat, cityLng] = getCityCoordinates(city);
    const res = await onCreateFoster({
      displayName,
      city,
      neighborhood,
      lat: cityLat,
      lng: cityLng,
      capacityDogs,
      fenceSecurity,
      supportKa: supportKa || supportEn || 'საკვები და ვეტ-შემოწმება',
      supportEn: supportEn || supportKa || 'Dog food & basic vet checkup',
    });
    if (!res.ok) {
      setFormError(res.error ?? 'Failed to add foster space');
      return;
    }
    setDisplayName('');
    setNeighborhood('');
    setSupportKa('');
    setSupportEn('');
    setFormOpen(false);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-4 px-3 pb-8 pt-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800">
            {t.foster.title}
          </h2>
          <p className="text-xs text-slate-500">{t.foster.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setFormOpen(true)}
          className="inline-flex shrink-0 items-center gap-1 rounded-2xl bg-brand-teal px-3 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-brand-teal-dark"
        >
          <Plus className="h-4 w-4" />
          <span>{t.foster.addSpaceBtn}</span>
        </button>
      </div>

      {/* 2-Tab Switcher */}
      <div className="grid grid-cols-2 gap-1.5 rounded-2xl border border-purple-100 bg-white p-1 shadow-sm">
        <button
          type="button"
          onClick={() => setSubTab('space')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
            subTab === 'space'
              ? 'bg-pastel-mint text-brand-teal-dark shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <Home className="h-4 w-4" />
          <span>{t.foster.tabSpace}</span>
        </button>
        <button
          type="button"
          onClick={() => setSubTab('sponsor')}
          className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold transition ${
            subTab === 'sponsor'
              ? 'bg-pastel-peach text-amber-900 shadow-sm'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          <HeartHandshake className="h-4 w-4" />
          <span>{t.foster.tabSponsor}</span>
        </button>
      </div>

      {toast && (
        <div className="rounded-2xl bg-slate-800 px-3 py-2 text-center text-xs font-bold text-white">
          {toast}
        </div>
      )}

      {subTab === 'space' ? (
        <div className="space-y-3">
          <div className="flex items-start gap-2 rounded-3xl border border-sky-200/80 bg-pastel-sky p-3.5 text-xs font-medium text-sky-950">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-sky-700" />
            <p>{t.foster.privacyBanner}</p>
          </div>

          {fosters.length === 0 ? (
            <div className="space-y-3 rounded-3xl border border-dashed border-purple-200 bg-white p-7 text-center">
              <p className="text-sm font-extrabold text-slate-800">
                {t.foster.emptySpaceTitle}
              </p>
              <p className="mx-auto max-w-md text-xs leading-relaxed text-slate-500">
                {t.foster.emptySpaceBody}
              </p>
              <button
                type="button"
                onClick={() => setFormOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-brand-teal px-4 py-2 text-xs font-extrabold text-white shadow-sm hover:bg-brand-teal-dark"
              >
                <Plus className="h-4 w-4" />
                <span>{t.foster.addSpaceBtn}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              {fosters.map((host) => (
              <article
                key={host.id}
                className="flex flex-col justify-between rounded-3xl border border-purple-100/80 bg-white p-4 shadow-sm"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-extrabold text-slate-800">
                        {host.displayName}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500">
                        {host.city} · {host.neighborhood} (~1 km)
                      </p>
                    </div>
                    {host.isVerified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-pastel-mint px-2.5 py-0.5 text-[10px] font-extrabold text-brand-teal-dark">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        {t.foster.verifiedBadge}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                    <span className="rounded-xl bg-pastel-lavender px-2.5 py-1 text-purple-900">
                      {t.foster.capacityLabel}: {host.capacityDogs}{' '}
                      {t.foster.dogsUnit}
                    </span>
                    <span
                      className={`rounded-xl px-2.5 py-1 ${
                        host.fenceSecurity === 'needs_fence_repair'
                          ? 'bg-pastel-peach text-amber-900'
                          : 'bg-pastel-mint text-brand-teal-dark'
                      }`}
                    >
                      {t.foster.fenceLevels[host.fenceSecurity]}
                    </span>
                  </div>

                  <div className="rounded-2xl bg-brand-bg p-3 text-xs text-slate-700">
                    <span className="font-extrabold text-slate-800">
                      {t.foster.neededSupport}:{' '}
                    </span>
                    {host.neededSupport[lang]}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setChatTarget(host)}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-2xl bg-brand-teal px-3 py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-brand-teal-dark"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{t.foster.privateChatBtn}</span>
                </button>
              </article>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <div className="rounded-3xl border border-amber-200/80 bg-pastel-peach p-3.5 text-xs font-semibold text-amber-950">
            {t.foster.sponsor.ibanNotice}
          </div>

          {sponsorships.length === 0 ? (
            <div className="space-y-2 rounded-3xl border border-dashed border-amber-200 bg-white p-7 text-center">
              <p className="text-sm font-extrabold text-slate-800">
                {t.foster.emptySponsorTitle}
              </p>
              <p className="mx-auto max-w-md text-xs leading-relaxed text-slate-500">
                {t.foster.emptySponsorBody}
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {sponsorships.map((item) => {
              const pct = Math.min(
                100,
                Math.round((item.pledgedGel / item.monthlyTargetGel) * 100),
              );
              return (
                <article
                  key={item.id}
                  className="space-y-3 rounded-3xl border border-purple-100/80 bg-white p-4 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[11px] font-extrabold uppercase tracking-wide text-brand-teal">
                        {item.fosterLabel}
                        {item.dogName ? ` · ${item.dogName[lang]}` : ''}
                      </p>
                      <h3 className="text-base font-extrabold text-slate-800">
                        {item.title[lang]}
                      </h3>
                    </div>
                    {item.isVerified && (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-pastel-mint px-2.5 py-0.5 text-[10px] font-extrabold text-brand-teal-dark">
                        <BadgeCheck className="h-3.5 w-3.5" />
                        {t.foster.verifiedBadge}
                      </span>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-slate-600">
                    {item.description[lang]}
                  </p>

                  {/* Progress bar in GEL */}
                  <div>
                    <div className="mb-1.5 flex justify-between text-xs font-bold">
                      <span className="text-slate-700">
                        {t.foster.sponsor.pledged}: {item.pledgedGel} ₾
                      </span>
                      <span className="text-slate-500">
                        {item.isOneTime
                          ? t.foster.sponsor.oneTimeGoal
                          : t.foster.sponsor.monthlyGoal}
                        : {item.monthlyTargetGel} ₾
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-pastel-lavender">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-teal-400 to-brand-teal transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* 1-tap copyable verified TBC / BOG IBANs */}
                  {(item.tbcIban.trim() || item.bogIban.trim()) && (
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {item.tbcIban.trim() && (
                        <button
                          type="button"
                          onClick={() => handleCopyIban(item.tbcIban)}
                          className="flex items-center justify-between rounded-2xl border border-purple-100 bg-brand-bg px-3 py-2.5 text-left text-[11px] hover:bg-pastel-sky/50"
                        >
                          <div className="min-w-0">
                            <span className="block font-extrabold text-slate-800">
                              {t.foster.sponsor.copyTbc}
                            </span>
                            <span className="block truncate font-mono text-slate-500">
                              {item.tbcIban}
                            </span>
                          </div>
                          <Copy className="ml-2 h-4 w-4 shrink-0 text-brand-teal" />
                        </button>
                      )}

                      {item.bogIban.trim() && (
                        <button
                          type="button"
                          onClick={() => handleCopyIban(item.bogIban)}
                          className="flex items-center justify-between rounded-2xl border border-purple-100 bg-brand-bg px-3 py-2.5 text-left text-[11px] hover:bg-pastel-peach/60"
                        >
                          <div className="min-w-0">
                            <span className="block font-extrabold text-slate-800">
                              {t.foster.sponsor.copyBog}
                            </span>
                            <span className="block truncate font-mono text-slate-500">
                              {item.bogIban}
                            </span>
                          </div>
                          <Copy className="ml-2 h-4 w-4 shrink-0 text-brand-teal" />
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={async () => {
                      await onPledge(item.id);
                      showToast(t.foster.sponsor.pledgedThanks);
                    }}
                    className="w-full rounded-2xl border border-teal-200 bg-pastel-mint py-2.5 text-xs font-extrabold text-brand-teal-dark hover:bg-teal-100/80"
                  >
                    {t.foster.sponsor.pledgeBtn}
                  </button>
                </article>
              );
            })}
            </div>
          )}
        </div>
      )}

      {/* New Foster Space Modal */}
      {formOpen && (
        <div
          className="no-print fixed inset-0 z-[1100] flex items-end justify-center bg-slate-900/60 backdrop-blur-sm sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
            <div className="flex items-center justify-between bg-brand-teal px-4 py-3 text-white">
              <h3 className="text-base font-extrabold">
                {t.foster.spaceForm.title}
              </h3>
              <button
                type="button"
                aria-label={t.foster.spaceForm.cancelBtn}
                onClick={() => setFormOpen(false)}
                className="rounded-xl p-1 text-teal-100 hover:bg-brand-teal-dark"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSubmitFoster} className="space-y-3 p-4">
              {formError && (
                <p className="rounded-xl bg-pastel-rose p-2 text-xs font-bold text-rose-900">
                  {formError}
                </p>
              )}
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {t.foster.spaceForm.displayName}
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full rounded-xl border border-purple-100 bg-brand-bg px-3 py-2 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {t.foster.spaceForm.city}
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full rounded-xl border border-purple-100 bg-brand-bg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {t.foster.spaceForm.neighborhood}
                  </label>
                  <input
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="w-full rounded-xl border border-purple-100 bg-brand-bg px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {t.foster.spaceForm.capacity}
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={capacityDogs}
                    onChange={(e) => setCapacityDogs(Number(e.target.value))}
                    className="w-full rounded-xl border border-purple-100 bg-brand-bg px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-700">
                    {t.foster.spaceForm.fenceLabel}
                  </label>
                  <select
                    value={fenceSecurity}
                    onChange={(e) =>
                      setFenceSecurity(e.target.value as FenceSecurity)
                    }
                    className="w-full rounded-xl border border-purple-100 bg-white px-2.5 py-2 text-xs font-semibold"
                  >
                    <option value="fully_fenced">
                      {t.foster.fenceLevels.fully_fenced}
                    </option>
                    <option value="indoor_apartment">
                      {t.foster.fenceLevels.indoor_apartment}
                    </option>
                    <option value="needs_fence_repair">
                      {t.foster.fenceLevels.needs_fence_repair}
                    </option>
                  </select>
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {t.foster.spaceForm.supportKa}
                </label>
                <input
                  type="text"
                  value={supportKa}
                  onChange={(e) => setSupportKa(e.target.value)}
                  className="w-full rounded-xl border border-purple-100 bg-brand-bg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {t.foster.spaceForm.supportEn}
                </label>
                <input
                  type="text"
                  value={supportEn}
                  onChange={(e) => setSupportEn(e.target.value)}
                  className="w-full rounded-xl border border-purple-100 bg-brand-bg px-3 py-2 text-sm"
                />
              </div>
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="flex-1 rounded-2xl border border-slate-200 py-2.5 text-sm font-bold text-slate-700"
                >
                  {t.foster.spaceForm.cancelBtn}
                </button>
                <button
                  type="submit"
                  className="flex-[2] rounded-2xl bg-brand-teal py-2.5 text-sm font-extrabold text-white"
                >
                  {t.foster.spaceForm.saveBtn}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <FosterChatModal
        foster={chatTarget}
        onClose={() => setChatTarget(null)}
      />
    </div>
  );
}
