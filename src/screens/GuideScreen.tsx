import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Heart,
  MapPin,
  Phone,
  Scale,
  ShieldAlert,
  ShieldCheck,
  WifiOff,
} from 'lucide-react';
import { MUNICIPAL_FACILITIES } from '../data/municipalFacilities';
import { useI18n } from '../i18n';
import { buildGoogleMapsDirectionsUrl } from '../utils/geo';

interface GuideScreenProps {
  onOpenRapidChecklist: () => void;
}

const YARD_CHECKLIST_KEY = 'safepaws_yard_checklist_v1';

export function GuideScreen({
  onOpenRapidChecklist,
}: GuideScreenProps): React.ReactElement {
  const { lang, t } = useI18n();
  const [yardChecked, setYardChecked] = useState<Record<number, boolean>>(() => {
    try {
      const raw = localStorage.getItem(YARD_CHECKLIST_KEY);
      return raw ? (JSON.parse(raw) as Record<number, boolean>) : {};
    } catch {
      return {};
    }
  });

  const toggleYardItem = (idx: number) => {
    setYardChecked((prev) => {
      const next = { ...prev, [idx]: !prev[idx] };
      try {
        localStorage.setItem(YARD_CHECKLIST_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-5 px-3 pb-8 pt-4">
      <div className="space-y-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-pastel-mint px-3 py-1 text-xs font-extrabold text-brand-teal-dark ring-1 ring-teal-200/70">
          <WifiOff className="h-3.5 w-3.5" />
          {t.guide.offlineReadyBadge}
        </span>
        <h2 className="text-lg font-extrabold text-slate-800">
          {t.guide.title}
        </h2>
      </div>

      {/* Quick Launch of Rapid Witness Checklist */}
      <button
        type="button"
        onClick={onOpenRapidChecklist}
        className="flex w-full items-center justify-between rounded-3xl bg-gradient-to-r from-brand-crimson to-brand-amber p-4 text-left text-white shadow-md hover:opacity-95"
      >
        <div className="flex items-center gap-3">
          <ShieldAlert className="h-6 w-6 shrink-0" />
          <span className="text-sm font-extrabold">
            {t.guide.openChecklistBtn}
          </span>
        </div>
        <ExternalLink className="h-4 w-4 shrink-0" />
      </button>

      {/* How to Use SafePaws GE (Step-by-Step Citizen Field Guide) */}
      <section className="space-y-2.5 rounded-3xl border border-teal-200/80 bg-white p-4 shadow-sm">
        <div>
          <h3 className="text-sm font-extrabold text-brand-teal-dark">
            {t.guide.howToUseTitle}
          </h3>
          <p className="text-xs text-slate-500">{t.guide.howToUseSubtitle}</p>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {t.guide.howToUseSteps.map((step) => (
            <div
              key={step.title}
              className="rounded-2xl border border-teal-100 bg-pastel-mint/45 p-3"
            >
              <p className="text-xs font-extrabold text-slate-800">
                {step.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {step.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Safe Documentation Rules */}
      <section className="space-y-2.5 rounded-3xl border border-purple-100/80 bg-white p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Scale className="h-5 w-5 text-brand-teal" />
          <h3 className="text-sm font-extrabold text-slate-800">
            {t.guide.legalSectionTitle}
          </h3>
        </div>
        <div className="space-y-2.5">
          {t.guide.legalRules.map((rule, idx) => (
            <div
              key={rule.title}
              className="rounded-2xl border border-purple-100/60 bg-pastel-lavender/45 p-3"
            >
              <p className="text-xs font-extrabold text-slate-800">
                {idx + 1}. {rule.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-700">
                {rule.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Yard Compliance Checklist */}
      <section className="space-y-2.5 rounded-3xl border border-purple-100/80 bg-white p-4 shadow-sm">
        <div>
          <h3 className="text-sm font-extrabold text-slate-800">
            {t.guide.yardChecklistTitle}
          </h3>
          <p className="text-xs text-slate-500">
            {t.guide.yardChecklistSubtitle}
          </p>
        </div>
        <div className="space-y-2">
          {t.guide.yardChecklistItems.map((item, idx) => {
            const done = Boolean(yardChecked[idx]);
            return (
              <button
                key={item}
                type="button"
                onClick={() => toggleYardItem(idx)}
                className={`flex w-full items-start gap-2.5 rounded-2xl border p-3 text-left text-xs transition ${
                  done
                    ? 'border-teal-200 bg-pastel-mint text-brand-teal-dark'
                    : 'border-purple-100/70 bg-pastel-cream/65 text-slate-800'
                }`}
              >
                {done ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-brand-teal" />
                ) : (
                  <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                )}
                <span className={done ? 'line-through' : ''}>{item}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Legal & NGO Emergency Contacts (Placeholders) */}
      <section className="space-y-2.5 rounded-3xl border border-purple-100/80 bg-white p-4 shadow-sm">
        <div>
          <h3 className="text-sm font-extrabold text-slate-800">
            {t.guide.contactsTitle}
          </h3>
          <p className="text-xs text-slate-500">{t.guide.contactsSubtitle}</p>
        </div>
        <div className="space-y-2">
          {t.guide.contacts.map((contact) => (
            <div
              key={contact.name}
              className="flex items-center justify-between gap-2 rounded-2xl border border-sky-100 bg-pastel-sky/55 px-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-slate-800">
                  {contact.name}
                </p>
                <p className="text-[11px] text-slate-600">{contact.role}</p>
              </div>
              <a
                href={`tel:${contact.phone.replace(/\s+/g, '')}`}
                className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-brand-teal px-2.5 py-1.5 text-xs font-bold text-white"
              >
                <Phone className="h-3.5 w-3.5" />
                <span>{contact.phone}</span>
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* Municipal Animal Monitoring & Intake Shelters (Offline Directory) */}
      <section className="space-y-2.5 rounded-3xl border border-purple-200/80 bg-white p-4 shadow-sm">
        <div>
          <h3 className="text-sm font-extrabold text-slate-800">
            {t.guide.agenciesSectionTitle}
          </h3>
          <p className="text-xs text-slate-500">{t.guide.agenciesSubtitle}</p>
        </div>
        <div className="space-y-2.5">
          {MUNICIPAL_FACILITIES.map((agency) => (
            <div
              key={agency.id}
              className="space-y-2 rounded-2xl border border-purple-100 bg-pastel-lavender/45 p-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="inline-block rounded-full bg-white px-2 py-0.5 text-[10px] font-extrabold text-purple-900">
                    {agency.city} ·{' '}
                    {agency.agencyType === 'hq'
                      ? t.map.agencyPopup.hqBadge
                      : t.map.agencyPopup.shelterBadge}
                  </span>
                  <p className="mt-1 text-xs font-extrabold text-slate-900">
                    {agency.name[lang]}
                  </p>
                  <p className="text-[11px] font-medium text-slate-600">
                    {agency.address[lang]}
                  </p>
                </div>
              </div>
              <p className="text-[11px] leading-relaxed text-slate-600">
                {agency.notes[lang]}
              </p>
              <div className="flex flex-wrap gap-2">
                {agency.phone && (
                  <a
                    href={`tel:${agency.phone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1 rounded-xl bg-brand-teal px-2.5 py-1.5 text-[11px] font-bold text-white"
                  >
                    <Phone className="h-3 w-3" />
                    <span>{agency.phone}</span>
                  </a>
                )}
                {agency.secondaryPhone && (
                  <a
                    href={`tel:${agency.secondaryPhone.replace(/\s+/g, '')}`}
                    className="inline-flex items-center gap-1 rounded-xl border border-teal-200 bg-pastel-mint px-2.5 py-1.5 text-[11px] font-bold text-brand-teal-dark"
                  >
                    <Phone className="h-3 w-3" />
                    <span>{agency.secondaryPhone}</span>
                  </a>
                )}
                <a
                  href={buildGoogleMapsDirectionsUrl(agency.lat, agency.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-xl border border-purple-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700"
                >
                  <MapPin className="h-3 w-3 text-purple-700" />
                  <span>{t.guide.agenciesMap}</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Keep SafePaws GE Free Transparency Card */}
      <section className="space-y-3 rounded-3xl border border-teal-200/80 bg-gradient-to-br from-white via-pastel-mint/45 to-pastel-lavender/45 p-4 shadow-sm">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-brand-crimson" />
            <h3 className="text-base font-extrabold text-slate-800">
              {t.guide.transparency.title}
            </h3>
          </div>
          <span className="rounded-full bg-pastel-mint px-2.5 py-0.5 text-xs font-extrabold text-brand-teal-dark">
            {t.guide.transparency.statusValue}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-slate-700">
          {t.guide.transparency.description}
        </p>

        <div className="rounded-2xl border border-teal-100 bg-white/90 p-3">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-slate-700">
              {t.guide.transparency.statusLabel}
            </span>
            <span className="text-brand-teal">
              {t.guide.transparency.progressText}
            </span>
          </div>
          <p className="mt-1 text-[11px] font-semibold text-slate-500">
            {t.guide.transparency.goalLabel}
          </p>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-pastel-lavender">
            <div className="h-full w-[8%] rounded-full bg-gradient-to-r from-teal-400 to-brand-teal" />
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-pastel-mint/70 p-3 text-xs">
          <p className="flex items-center gap-1.5 font-extrabold text-brand-teal-dark">
            <ShieldCheck className="h-4 w-4 shrink-0" />
            <span>{t.guide.transparency.safeFundingTitle}</span>
          </p>
          <p className="mt-1 leading-relaxed text-slate-700">
            {t.guide.transparency.safeFundingBody}
          </p>
        </div>
      </section>
    </div>
  );
}
