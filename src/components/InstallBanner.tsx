import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useI18n } from '../i18n';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const DISMISS_KEY = 'safepaws_install_banner_dismissed_v1';

function isIosNonStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent;
  const isIos = /iPad|iPhone|iPod/.test(ua);
  const nav = window.navigator as Navigator & { standalone?: boolean };
  const isStandalone =
    nav.standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches;
  return isIos && !isStandalone;
}

export function InstallBanner(): React.ReactElement | null {
  const { t } = useI18n();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHint, setShowIosHint] = useState(false);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return localStorage.getItem(DISMISS_KEY) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    setShowIosHint(isIosNonStandalone());

    const handler = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  if (dismissed || (!deferredPrompt && !showIosHint)) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // Ignore storage errors
    }
  };

  const handleAndroidInstall = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  return (
    <div className="no-print relative z-[600] shrink-0 border-b border-purple-100/80 bg-gradient-to-r from-pastel-lavender via-pastel-mint to-pastel-peach px-3 py-2">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/icons/logo.png"
            alt="SafePaws GE"
            className="h-8 w-8 shrink-0 rounded-xl object-cover shadow-sm"
          />
          <div className="min-w-0">
            <p className="truncate text-xs font-extrabold text-slate-800">
              {deferredPrompt ? t.install.androidTitle : t.install.iosTitle}
            </p>
            <p className="text-[11px] leading-snug text-slate-700">
              {deferredPrompt ? t.install.androidBody : t.install.iosBody}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {deferredPrompt && (
            <button
              type="button"
              onClick={handleAndroidInstall}
              className="rounded-xl bg-brand-teal px-3 py-1.5 text-xs font-extrabold text-white shadow-sm hover:bg-brand-teal-dark"
            >
              {t.install.installBtn}
            </button>
          )}
          <button
            type="button"
            onClick={handleDismiss}
            aria-label={t.install.dismiss}
            className="rounded-xl p-1.5 text-slate-500 hover:bg-white/60 hover:text-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
