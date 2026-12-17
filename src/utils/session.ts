const SESSION_KEY = 'safepaws_anon_session_v1';
const LAST_ALERT_TS_KEY = 'safepaws_last_alert_ts_v1';
const ALERT_COOLDOWN_MS = 15 * 60 * 1000;

function generateRandomId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `sp-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;
}

export function getAnonymousSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_KEY);
    if (existing) {
      return existing;
    }
    const created = generateRandomId();
    localStorage.setItem(SESSION_KEY, created);
    return created;
  } catch {
    return generateRandomId();
  }
}

export async function getHashedSessionId(): Promise<string> {
  const raw = getAnonymousSessionId();
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    try {
      const data = new TextEncoder().encode(raw);
      const digest = await crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    } catch {
      // Fallback below if subtle digest fails
    }
  }
  let h = 2166136261;
  for (let i = 0; i < raw.length; i += 1) {
    h ^= raw.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

export function getAlertCooldownRemainingMs(): number {
  try {
    const raw = localStorage.getItem(LAST_ALERT_TS_KEY);
    if (!raw) return 0;
    const lastTs = Number(raw);
    if (!Number.isFinite(lastTs)) return 0;
    const elapsed = Date.now() - lastTs;
    return Math.max(0, ALERT_COOLDOWN_MS - elapsed);
  } catch {
    return 0;
  }
}

export function recordAlertPosted(): void {
  try {
    localStorage.setItem(LAST_ALERT_TS_KEY, String(Date.now()));
  } catch {
    // Ignore storage quota errors
  }
}
