import type { ExternalVideoLink, Result, VideoPlatform } from '../types/domain';

const PLATFORM_LABELS: Record<VideoPlatform, string> = {
  telegram: 'Telegram',
  tiktok: 'TikTok',
  instagram: 'Instagram Reels',
  youtube: 'YouTube',
};

function matchesHost(hostname: string, root: string): boolean {
  return hostname === root || hostname.endsWith(`.${root}`);
}

/**
 * Validates that an external video URL uses HTTPS and points to one of the
 * four supported zero-cost external hosts: Telegram, TikTok, Instagram Reels, or YouTube.
 */
export function validateExternalVideoLink(
  rawUrl: string,
): Result<ExternalVideoLink, string> {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return { ok: false, error: 'URL is empty' };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return { ok: false, error: 'Invalid URL format' };
  }

  if (parsed.protocol !== 'https:') {
    return { ok: false, error: 'Only HTTPS links are allowed' };
  }

  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname;

  if (
    (matchesHost(host, 't.me') || matchesHost(host, 'telegram.me')) &&
    path.length > 1
  ) {
    return {
      ok: true,
      value: {
        url: parsed.toString(),
        platform: 'telegram',
        label: PLATFORM_LABELS.telegram,
      },
    };
  }

  if (matchesHost(host, 'tiktok.com') && path.length > 1) {
    return {
      ok: true,
      value: {
        url: parsed.toString(),
        platform: 'tiktok',
        label: PLATFORM_LABELS.tiktok,
      },
    };
  }

  if (
    matchesHost(host, 'instagram.com') &&
    (/^\/(reel|reels|p)\/[^/]+/i.test(path) ||
      /^\/[^/]+\/(reel|reels)\/[^/]+/i.test(path))
  ) {
    return {
      ok: true,
      value: {
        url: parsed.toString(),
        platform: 'instagram',
        label: PLATFORM_LABELS.instagram,
      },
    };
  }

  if (
    (matchesHost(host, 'youtu.be') && path.length > 1) ||
    (matchesHost(host, 'youtube.com') &&
      (path.startsWith('/watch') ||
        path.startsWith('/shorts/') ||
        path.startsWith('/live/') ||
        path.startsWith('/embed/')))
  ) {
    return {
      ok: true,
      value: {
        url: parsed.toString(),
        platform: 'youtube',
        label: PLATFORM_LABELS.youtube,
      },
    };
  }

  return {
    ok: false,
    error:
      'Supported links: Telegram (t.me), TikTok, Instagram Reels, or YouTube only.',
  };
}
