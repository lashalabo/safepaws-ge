import React from 'react';
import { Bell, User, Wifi, WifiOff } from 'lucide-react';
import { useI18n } from '../i18n';
import { isMockMode } from '../services/supabaseClient';

interface HeaderProps {
  isOnline: boolean;
  watchZoneCount: number;
  isSignedIn: boolean;
  onOpenWatchZones: () => void;
  onOpenAuth: () => void;
}

export function Header({
  isOnline,
  watchZoneCount,
  isSignedIn,
  onOpenWatchZones,
  onOpenAuth,
}: HeaderProps): React.ReactElement {
  const { t, toggleLang } = useI18n();
  const mockActive = isMockMode();

  return (
    <header className="no-print relative z-[600] shrink-0 border-b border-purple-100/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 px-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2.5">
          <img
            src="/icons/logo.png"
            alt="SafePaws GE"
            className="h-9 w-9 shrink-0 rounded-2xl object-cover shadow-sm ring-1 ring-teal-200/70"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h1 className="truncate text-base font-extrabold leading-tight text-slate-800">
                {t.appName}
              </h1>
              {mockActive && (
                <span className="rounded-full bg-pastel-lavender px-2 py-0.5 text-[10px] font-bold text-purple-800">
                  {t.mockModeBadge}
                </span>
              )}
            </div>
            <p className="truncate text-[11px] font-medium text-slate-500">
              {t.appSubtitle}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-bold ${
              isOnline
                ? 'bg-pastel-mint text-brand-teal-dark'
                : 'bg-pastel-peach text-amber-900'
            }`}
            title={isOnline ? t.onlineBadge : t.offlineBadge}
          >
            {isOnline ? (
              <Wifi className="h-3.5 w-3.5" />
            ) : (
              <WifiOff className="h-3.5 w-3.5" />
            )}
            <span className="hidden sm:inline">
              {isOnline ? t.onlineBadge : t.offlineBadge}
            </span>
          </span>

          <button
            type="button"
            onClick={onOpenWatchZones}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-purple-100 bg-pastel-lavender/60 text-slate-700 transition hover:bg-pastel-lavender active:scale-95"
            aria-label={t.map.watchZonesBtn}
            title={t.map.watchZonesBtn}
          >
            <Bell className="h-4 w-4" />
            {watchZoneCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-brand-crimson px-1 text-[10px] font-bold text-white">
                {watchZoneCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onOpenAuth}
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-2xl border border-purple-100 bg-pastel-sky/70 text-slate-700 transition hover:bg-pastel-sky active:scale-95"
            aria-label={t.auth.signInBtn}
            title={t.auth.modalTitle}
          >
            <User className="h-4 w-4" />
            {isSignedIn && (
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleLang}
            className="inline-flex h-9 items-center justify-center rounded-2xl bg-brand-teal px-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-brand-teal-dark active:scale-95"
          >
            {t.langToggleLabel}
          </button>
        </div>
      </div>
    </header>
  );
}
