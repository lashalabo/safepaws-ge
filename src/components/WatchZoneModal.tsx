import React, { useState } from 'react';
import { Bell, Info, Trash2, X } from 'lucide-react';
import { useI18n } from '../i18n';
import type { WatchZone } from '../types/domain';

interface WatchZoneModalProps {
  isOpen: boolean;
  mapCenter: { lat: number; lng: number };
  zones: WatchZone[];
  onSaveZone: (
    zone: Omit<WatchZone, 'id' | 'createdAt'>,
    pushSubscriptionJson?: PushSubscriptionJSON | null,
  ) => Promise<void>;
  onDeleteZone: (id: string) => Promise<void>;
  onClose: () => void;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; i += 1) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function WatchZoneModal({
  isOpen,
  mapCenter,
  zones,
  onSaveZone,
  onDeleteZone,
  onClose,
}: WatchZoneModalProps): React.ReactElement | null {
  const { t } = useI18n();
  const [label, setLabel] = useState('');
  const [radiusKm, setRadiusKm] = useState(2);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  if (!isOpen) return null;

  const maxReached = zones.length >= 2;

  const handleSave = async (requestPush: boolean) => {
    if (maxReached) return;
    setSaving(true);
    setStatusNotice(null);

    let pushSubJson: PushSubscriptionJSON | null = null;
    let pushEnabled = false;

    if (requestPush) {
      if (
        typeof window === 'undefined' ||
        !('Notification' in window) ||
        !('serviceWorker' in navigator) ||
        !('PushManager' in window)
      ) {
        setStatusNotice(t.map.watchZoneModal.pushUnsupported);
      } else {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') {
          setStatusNotice(t.map.watchZoneModal.pushDenied);
        } else {
          const vapidKey = import.meta.env.VITE_VAPID_PUBLIC_KEY?.trim();
          if (vapidKey) {
            try {
              const registration = await navigator.serviceWorker.ready;
              const existing = await registration.pushManager.getSubscription();
              const sub =
                existing ??
                (await registration.pushManager.subscribe({
                  userVisibleOnly: true,
                  applicationServerKey: urlBase64ToUint8Array(vapidKey)
                    .buffer as ArrayBuffer,
                }));
              pushSubJson = sub.toJSON();
              pushEnabled = true;
            } catch {
              setStatusNotice(t.map.watchZoneModal.pushUnsupported);
            }
          } else {
            // Mock/local mode without VAPID configured still records user preference
            pushEnabled = true;
          }
        }
      }
    }

    await onSaveZone(
      {
        label:
          label.trim() ||
          `Zone (${mapCenter.lat.toFixed(3)}, ${mapCenter.lng.toFixed(3)})`,
        lat: mapCenter.lat,
        lng: mapCenter.lng,
        radiusKm,
        pushEnabled,
      },
      pushSubJson,
    );

    setLabel('');
    setSaving(false);
  };

  return (
    <div
      className="no-print fixed inset-0 z-[1100] flex items-end justify-center bg-slate-950/60 backdrop-blur-sm sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex max-h-[90dvh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between bg-brand-teal px-4 py-3.5 text-white">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5" />
            <h2 className="text-base font-extrabold">
              {t.map.watchZoneModal.title}
            </h2>
          </div>
          <button
            type="button"
            aria-label={t.map.watchZoneModal.close}
            onClick={onClose}
            className="rounded-xl p-1 text-teal-100 hover:bg-brand-teal-dark"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-3.5 overflow-y-auto p-4">
          <p className="text-xs leading-relaxed text-slate-600">
            {t.map.watchZoneModal.subtitle}
          </p>

          {/* Mandatory iOS Safari 16.4+ notice */}
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
            <div className="flex items-start gap-2">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand-amber" />
              <div>
                <p className="font-bold">{t.map.watchZoneModal.iosNoticeTitle}</p>
                <p className="mt-0.5 leading-relaxed text-amber-900">
                  {t.map.watchZoneModal.iosNoticeBody}
                </p>
              </div>
            </div>
          </div>

          {statusNotice && (
            <div className="rounded-xl bg-slate-100 p-2.5 text-xs font-medium text-slate-800">
              {statusNotice}
            </div>
          )}

          {maxReached ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-semibold text-slate-700">
              {t.map.watchZoneModal.maxZonesNotice}
            </div>
          ) : (
            <div className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">
                  {t.map.watchZoneModal.zoneLabelInput}
                </label>
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder={t.map.watchZoneModal.zoneLabelPlaceholder}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-teal focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between text-xs font-bold text-slate-700">
                  <span>{t.map.watchZoneModal.radiusLabel}</span>
                  <span className="text-brand-teal">{radiusKm} km</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={5}
                  step={0.5}
                  value={radiusKm}
                  onChange={(e) => setRadiusKm(Number(e.target.value))}
                  className="w-full accent-brand-teal"
                />
                <p className="mt-1 font-mono text-[11px] text-slate-500">
                  {t.map.watchZoneModal.useCurrentCenter}:{' '}
                  {mapCenter.lat.toFixed(4)}, {mapCenter.lng.toFixed(4)}
                </p>
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(true)}
                  className="w-full rounded-xl bg-brand-teal px-4 py-2.5 text-xs font-extrabold text-white hover:bg-brand-teal-dark disabled:opacity-50"
                >
                  {t.map.watchZoneModal.enablePushBtn}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => handleSave(false)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-50"
                >
                  {t.map.watchZoneModal.saveLocalBtn}
                </button>
              </div>
            </div>
          )}

          {/* Saved Watch Zones List */}
          <div>
            <h3 className="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500">
              {t.map.watchZoneModal.savedZonesTitle} ({zones.length}/2)
            </h3>
            <div className="space-y-2">
              {zones.map((zone) => (
                <div
                  key={zone.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {zone.label}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                      <span>{zone.radiusKm} km</span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-semibold ${
                          zone.pushEnabled
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {zone.pushEnabled
                          ? t.map.watchZoneModal.pushEnabledBadge
                          : t.map.watchZoneModal.localOnlyBadge}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteZone(zone.id)}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-brand-crimson"
                    aria-label={t.map.watchZoneModal.remove}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 bg-slate-50 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl border border-slate-300 bg-white py-2 text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            {t.map.watchZoneModal.close}
          </button>
        </div>
      </div>
    </div>
  );
}
