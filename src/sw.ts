/// <reference lib="webworker" />
import { clientsClaim } from 'workbox-core';
import { ExpirationPlugin } from 'workbox-expiration';
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching';
import { NavigationRoute, registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
};

self.skipWaiting();
clientsClaim();

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST);

// Offline navigation fallback to precached app shell
const navigationHandler = createHandlerBoundToURL('/index.html');
registerRoute(new NavigationRoute(navigationHandler));

// Cache OpenStreetMap & fallback CartoDB map tiles locally for offline rendering
registerRoute(
  ({ url }) =>
    url.hostname.endsWith('tile.openstreetmap.org') ||
    url.hostname.endsWith('basemaps.cartocdn.com'),
  new CacheFirst({
    cacheName: 'safepaws-osm-tiles-v1',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 200,
        maxAgeSeconds: 7 * 24 * 60 * 60,
        purgeOnQuotaError: true,
      }),
    ],
  }),
);

interface PushAlertPayload {
  title?: string;
  body?: string;
  alertId?: string;
  lat?: number;
  lng?: number;
  url?: string;
}

self.addEventListener('push', (event: PushEvent) => {
  const defaultTitle = 'ყურშა (Kursha) — აქტიური სიგნალი / Capture Alert';
  const defaultBody =
    'A capture van sighting was reported inside your saved Watch Zone.';

  let payload: PushAlertPayload = {};
  if (event.data) {
    try {
      payload = event.data.json() as PushAlertPayload;
    } catch {
      payload = { body: event.data.text() };
    }
  }

  const title = payload.title ?? defaultTitle;
  const body = payload.body ?? defaultBody;
  const targetUrl = payload.alertId
    ? `/#alert=${encodeURIComponent(payload.alertId)}`
    : (payload.url ?? '/');

  event.waitUntil(
    self.registration.showNotification(title, {
      body,
      icon: '/icons/icon-192.png',
      badge: '/icons/icon-192.png',
      tag: payload.alertId
        ? `safepaws-alert-${payload.alertId}`
        : 'safepaws-alert',
      data: {
        url: targetUrl,
        alertId: payload.alertId,
        lat: payload.lat,
        lng: payload.lng,
      },
    }),
  );
});

self.addEventListener('notificationclick', (event: NotificationEvent) => {
  event.notification.close();

  const data = (event.notification.data ?? {}) as { url?: string };
  const targetPath = data.url ?? '/';

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ('focus' in client) {
            client.navigate(targetPath).catch(() => undefined);
            return client.focus();
          }
        }
        return self.clients.openWindow(targetPath);
      }),
  );
});
