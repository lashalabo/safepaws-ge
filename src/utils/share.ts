import type { CaptureAlert, DogPassport } from '../types/domain';
import { buildGoogleMapsPinUrl } from './geo';

/**
 * Formats a ready-to-paste bilingual Telegram / SMS alert message with exact
 * coordinates, timestamp, van/dog details, and witness request status.
 */
export function formatAlertShareMessage(
  alert: CaptureAlert,
  linkedDog?: DogPassport,
): string {
  const mapUrl = buildGoogleMapsPinUrl(alert.lat, alert.lng);
  const timeStr = new Date(alert.createdAt).toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const witnessLine = alert.witnessesNeeded
    ? '🚨 მოწმეები საჭიროა გადაღებისთვის / WITNESSES NEEDED TO FILM'
    : '⚠️ შეტყობინება მანქანის დაფიქსირებაზე / Capture Van Sighting';

  const dogLine = linkedDog
    ? `\n🐕 ${linkedDog.name.ka} / ${linkedDog.name.en} (Ear-tag: ${linkedDog.earTagId})`
    : '';

  const noteLine = alert.note.trim() ? `\n📝 ${alert.note.trim()}` : '';

  return [
    '🐾 SafePaws GE (უსაფრთხო თათი)',
    witnessLine,
    `📍 ${mapUrl}`,
    `🕒 ${timeStr}${dogLine}${noteLine}`,
    '⚖️ დაიცავით დისტანცია — ნუ შეეხებით მანქანას ან თანამშრომლებს (მოერიდეთ 2,000 ₾ ჯარიმას).',
  ].join('\n');
}

export async function shareOrCopy(
  text: string,
  title = 'SafePaws GE Alert',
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
