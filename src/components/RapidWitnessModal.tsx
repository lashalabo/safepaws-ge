import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Circle,
  ExternalLink,
  Share2,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useI18n } from '../i18n';
import type { CaptureAlert, DogPassport } from '../types/domain';
import { buildGoogleMapsDirectionsUrl } from '../utils/geo';
import { formatAlertShareMessage, shareOrCopy } from '../utils/share';

interface RapidWitnessModalProps {
  isOpen: boolean;
  alert: CaptureAlert | null;
  linkedDog?: DogPassport;
  onClose: () => void;
}

export function RapidWitnessModal({
  isOpen,
  alert,
  linkedDog,
  onClose,
}: RapidWitnessModalProps): React.ReactElement | null {
  const { t } = useI18n();
  const [checkedItems, setCheckedItems] = useState<Record<number, boolean>>({});
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggleItem = (idx: number) => {
    setCheckedItems((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const completedCount = t.witnessChecklist.items.filter(
    (_, idx) => checkedItems[idx],
  ).length;

  const handleShareTelegram = async () => {
    const message = alert
      ? formatAlertShareMessage(alert, linkedDog)
      : '🐾 SafePaws GE (უსაფრთხო თათი) — Rapid Witness Checklist / მოწმის სწრაფი ინსტრუქცია';
    const result = await shareOrCopy(message, t.witnessChecklist.header);
    if (result !== 'failed') {
      setShareFeedback(t.witnessChecklist.copiedFeedback);
      setTimeout(() => setShareFeedback(null), 3000);
    }
  };

  const routeUrl = alert
    ? buildGoogleMapsDirectionsUrl(alert.lat, alert.lng)
    : null;

  return (
    <div
      className="no-print fixed inset-0 z-[1100] flex items-end justify-center bg-slate-900/65 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="witness-checklist-title"
    >
      <div className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-slate-700/20 bg-slate-800 px-4 py-3.5 text-white">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="h-6 w-6 shrink-0 text-amber-300" />
            <div>
              <h2
                id="witness-checklist-title"
                className="text-base font-extrabold leading-tight"
              >
                {t.witnessChecklist.header}
              </h2>
              <p className="text-[11px] text-slate-300">
                {t.witnessChecklist.progressLabel}: {completedCount}/
                {t.witnessChecklist.items.length}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.witnessChecklist.closeBtn}
            className="rounded-xl p-1.5 text-slate-300 hover:bg-slate-700 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Amber / Crimson Warning Banner */}
        <div className="border-b border-rose-200 bg-gradient-to-r from-brand-crimson to-brand-amber px-4 py-3 text-white">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <p className="text-sm font-extrabold leading-snug">
              {t.witnessChecklist.warningBanner}
            </p>
          </div>
        </div>

        {/* Scrollable Interactive Checklist */}
        <div className="flex-1 space-y-2.5 overflow-y-auto bg-brand-bg/60 px-4 py-3.5">
          {t.witnessChecklist.items.map((item, idx) => {
            const checked = Boolean(checkedItems[idx]);
            return (
              <button
                key={item.title}
                type="button"
                onClick={() => toggleItem(idx)}
                className={`flex w-full items-start gap-3 rounded-2xl border p-3.5 text-left transition ${
                  checked
                    ? 'border-teal-300 bg-pastel-mint/75'
                    : 'border-purple-100 bg-white hover:border-teal-200'
                }`}
              >
                <span className="mt-0.5 shrink-0">
                  {checked ? (
                    <CheckCircle2 className="h-6 w-6 text-brand-teal" />
                  ) : (
                    <Circle className="h-6 w-6 text-slate-300" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm font-extrabold leading-snug ${
                      checked
                        ? 'text-brand-teal-dark line-through'
                        : 'text-slate-800'
                    }`}
                  >
                    {idx + 1}. {item.title}
                  </p>
                  {item.body && (
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {item.body}
                    </p>
                  )}
                  {item.bullets.length > 0 && (
                    <ul className="mt-1.5 space-y-1 text-xs font-semibold leading-relaxed text-slate-700">
                      {item.bullets.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer Buttons & Disclaimer */}
        <div className="space-y-2 border-t border-purple-100 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {shareFeedback && (
            <div className="rounded-xl bg-pastel-mint px-3 py-1.5 text-center text-xs font-bold text-brand-teal-dark">
              {shareFeedback}
            </div>
          )}

          <div className="flex flex-col gap-2 sm:flex-row">
            {routeUrl ? (
              <a
                href={routeUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={onClose}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl bg-brand-teal px-4 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-brand-teal-dark"
              >
                <ExternalLink className="h-4 w-4" />
                <span>{t.witnessChecklist.primaryBtn}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="inline-flex flex-1 items-center justify-center rounded-2xl bg-brand-teal px-4 py-3 text-sm font-extrabold text-white shadow-sm hover:bg-brand-teal-dark"
              >
                {t.witnessChecklist.primaryBtn}
              </button>
            )}

            <button
              type="button"
              onClick={handleShareTelegram}
              className="inline-flex items-center justify-center gap-2 rounded-2xl border border-purple-100 bg-pastel-lavender/60 px-4 py-3 text-sm font-bold text-slate-800 hover:bg-pastel-lavender"
            >
              <Share2 className="h-4 w-4 text-brand-teal" />
              <span>{t.witnessChecklist.secondaryBtn}</span>
            </button>
          </div>

          <p className="text-center text-[11px] leading-snug text-slate-500">
            {t.witnessChecklist.disclaimer}
          </p>
        </div>
      </div>
    </div>
  );
}
