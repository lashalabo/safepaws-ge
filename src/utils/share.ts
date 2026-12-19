import type { CaptureAlert, DogPassport } from '../types/domain';
import { buildGoogleMapsPinUrl } from './geo';

const DEFAULT_PUBLIC_APP_URL = 'https://kursha.pages.dev';

function getPublicAppOrigin(): string {
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return DEFAULT_PUBLIC_APP_URL;
}

/**
 * Formats a ready-to-paste bilingual Telegram / Facebook / SMS alert message with exact
 * coordinates, Kursha live deep link, timestamp, van/dog details, and witness request status.
 */
export function formatAlertShareMessage(
  alert: CaptureAlert,
  linkedDog?: DogPassport,
): string {
  const mapUrl = buildGoogleMapsPinUrl(alert.lat, alert.lng);
  const liveUrl = `${getPublicAppOrigin()}/#alert=${encodeURIComponent(alert.id)}`;
  const timeStr = new Date(alert.createdAt).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });

  let statusLine = alert.witnessesNeeded
    ? '🚨 მოწმეები საჭიროა გადაღებისთვის / WITNESSES NEEDED TO FILM'
    : '⚠️ შეტყობინება მანქანის დაფიქსირებაზე / Capture Van Sighting';

  if (alert.resolutionStatus === 'dog_safe_indoors') {
    statusLine = '✅ ძაღლი უსაფრთხოდაა დახურულ სივრცეში / DOG SAFE INDOORS';
  } else if (alert.resolutionStatus === 'van_left') {
    statusLine = 'ℹ️ მანქანამ ტერიტორია დატოვა / VAN LEFT AREA';
  }

  const dogLine = linkedDog
    ? `\n🐕 ${linkedDog.name.ka} / ${linkedDog.name.en} (Ear-tag: ${linkedDog.earTagId})`
    : '';

  const noteLine = alert.note.trim() ? `\n📝 ${alert.note.trim()}` : '';
  const sourceLine = alert.sourcePostUrl?.trim()
    ? `\n💬 FB / TG: ${alert.sourcePostUrl.trim()}`
    : '';

  return [
    '🐾 ყურშა (Kursha)',
    statusLine,
    `🔗 Live: ${liveUrl}`,
    `📍 ${mapUrl}`,
    `🕒 ${timeStr}${dogLine}${noteLine}${sourceLine}`,
    '⚖️ დაიცავით დისტანცია — ნუ შეეხებით მანქანას ან თანამშრომლებს (მოერიდეთ 2,000 ₾ ჯარიმას).',
  ].join('\n');
}

/**
 * Formats a concise bilingual Dog Digital Passport share message with
 * ear-tag ID, permanent body markings, and direct passport deep link for Facebook & Telegram.
 */
export function formatDogShareMessage(dog: DogPassport): string {
  const passportUrl = `${getPublicAppOrigin()}/#dog=${encodeURIComponent(dog.id)}`;
  const hideExactPin =
    dog.isApproxLocation || dog.status === 'on_street';
  const locationLine = hideExactPin
    ? `📍 ${dog.city}, ${dog.district} (~450 m approximate zone / ზუსტი წერტილი დაფარულია)`
    : `📍 ${dog.city}, ${dog.district} · ${buildGoogleMapsPinUrl(dog.lat, dog.lng)}`;
  const marksLine = dog.distinctiveMarks?.trim()
    ? `\n🔎 ნიშნები / Markings: ${dog.distinctiveMarks.trim()}`
    : '';
  const flags = [
    dog.vaccinated ? '💉 აცრილი / Vaccinated' : null,
    dog.sterilized ? '✂️ კასტრირებული / Sterilized' : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return [
    `🐾 ყურშა (Kursha) — ${dog.name.ka} / ${dog.name.en}`,
    `🏷️ ბირკა / Ear-tag: ${dog.earTagId}`,
    locationLine,
    flags ? `${flags}${marksLine}` : marksLine.trim(),
    `🔗 პასპორტი / Dossier: ${passportUrl}`,
  ]
    .filter(Boolean)
    .join('\n');
}

export async function shareOrCopy(
  text: string,
  title = 'ყურშა (Kursha) Alert',
): Promise<'shared' | 'copied' | 'failed'> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      await navigator.share({ title, text });
      return 'shared';
    } catch (err) {
      // Fall through to clipboard copy if user cancelled or Web Share unsupported for text
      if (err instanceof Error && err.name === 'AbortError') {
        return 'failed';
      }
    }
  }

  return copyText(text);
}

export async function copyText(text: string): Promise<'copied' | 'failed'> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return 'copied';
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok ? 'copied' : 'failed';
  } catch {
    return 'failed';
  }
}
