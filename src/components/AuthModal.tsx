import React, { useState } from 'react';
import { LogOut, Mail, ShieldCheck, X } from 'lucide-react';
import { useI18n } from '../i18n';
import type { AuthUserSummary } from '../services/dataService';
import { isMockMode } from '../services/supabaseClient';

interface AuthModalProps {
  isOpen: boolean;
  user: AuthUserSummary | null;
  onSignIn: (email: string) => Promise<{ ok: boolean; error?: string; mode?: string }>;
  onSignOut: () => Promise<void>;
  onClose: () => void;
}

export function AuthModal({
  isOpen,
  user,
  onSignIn,
  onSignOut,
  onClose,
}: AuthModalProps): React.ReactElement | null {
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const mockActive = isMockMode();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setFeedback(null);
    setSubmitting(true);
    const res = await onSignIn(email);
    setSubmitting(false);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Failed to sign in');
      return;
    }
    if (res.mode === 'demo_signed_in') {
      setFeedback(t.auth.demoSignedIn);
      setEmail('');
    } else {
      setFeedback(t.auth.magicLinkSent);
    }
  };

  return (
    <div
      className="no-print fixed inset-0 z-[1100] flex items-end justify-center bg-slate-900/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between bg-brand-teal px-4 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            <h2 className="text-base font-extrabold">{t.auth.modalTitle}</h2>
          </div>
          <button
            type="button"
            aria-label={t.auth.closeBtn}
            onClick={onClose}
            className="rounded-xl p-1 text-teal-100 hover:bg-brand-teal-dark"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3.5 p-4">
          <div className="rounded-2xl bg-pastel-mint/70 p-3 text-xs font-semibold text-brand-teal-dark">
            {t.auth.modalSubtitle}
          </div>

          {user ? (
            <div className="space-y-3 rounded-2xl border border-purple-100 bg-brand-bg p-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
                  {t.auth.signedInAs}
                </p>
                <p className="mt-0.5 text-sm font-extrabold text-slate-800">
                  {user.displayName}
                </p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await onSignOut();
                  setFeedback(null);
                }}
                className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-pastel-rose px-4 py-2.5 text-xs font-extrabold text-rose-900 hover:bg-rose-100"
              >
                <LogOut className="h-4 w-4" />
                <span>{t.auth.signOutBtn}</span>
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3">
              <p className="text-xs text-slate-600">{t.auth.anonymousNote}</p>

              {errorMsg && (
                <div className="rounded-xl bg-pastel-rose p-2.5 text-xs font-bold text-rose-900">
                  {errorMsg}
                </div>
              )}

              {feedback && (
                <div className="rounded-xl bg-pastel-mint p-2.5 text-xs font-bold text-brand-teal-dark">
                  {feedback}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {t.auth.emailLabel}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.auth.emailPlaceholder}
                    className="w-full rounded-2xl border border-purple-100 bg-brand-bg py-2 pl-9 pr-3 text-sm focus:border-brand-teal focus:bg-white focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-2xl bg-brand-teal py-2.5 text-xs font-extrabold text-white shadow-sm hover:bg-brand-teal-dark disabled:opacity-50"
              >
                {mockActive ? t.auth.mockSignInBtn : t.auth.sendMagicLink}
              </button>
            </form>
          )}
        </div>

        <div className="border-t border-purple-100 bg-brand-bg px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-2xl border border-purple-100 bg-white py-2 text-xs font-bold text-slate-700 hover:bg-pastel-lavender/40"
          >
            {t.auth.closeBtn}
          </button>
        </div>
      </div>
    </div>
  );
}
