import { describe, expect, it } from 'vitest';
import {
  validateCommunityPostUrl,
  validateExternalVideoLink,
} from '../videoLinks';

describe('validateExternalVideoLink', () => {
  it('accepts Telegram links', () => {
    const res = validateExternalVideoLink('https://t.me/safepaws_ge/124');
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.platform).toBe('telegram');
    }
  });

  it('accepts TikTok links', () => {
    const res = validateExternalVideoLink(
      'https://www.tiktok.com/@tbilisi_dogs/video/7401928374',
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.platform).toBe('tiktok');
    }
  });

  it('accepts Instagram Reels links', () => {
    const res = validateExternalVideoLink(
      'https://www.instagram.com/reel/C8xYzAb1234/',
    );
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.value.platform).toBe('instagram');
    }
  });

  it('accepts YouTube and youtu.be links', () => {
    const yt = validateExternalVideoLink(
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    );
    const shortYt = validateExternalVideoLink('https://youtu.be/dQw4w9WgXcQ');
    expect(yt.ok).toBe(true);
    expect(shortYt.ok).toBe(true);
  });

  it('rejects non-HTTPS or unsupported domains', () => {
    expect(validateExternalVideoLink('http://t.me/test/1').ok).toBe(false);
    expect(
      validateExternalVideoLink('https://example.com/video.mp4').ok,
    ).toBe(false);
    expect(
      validateExternalVideoLink('https://instagram.com/profile_only').ok,
    ).toBe(false);
    expect(validateExternalVideoLink('not a url').ok).toBe(false);
  });
});

describe('validateCommunityPostUrl', () => {
  it('accepts Facebook and Telegram post links while rejecting arbitrary domains', () => {
    const fb = validateCommunityPostUrl(
      'https://www.facebook.com/groups/tbilisi/posts/999',
    );
    const tg = validateCommunityPostUrl('https://t.me/safepaws_ge/55');
    expect(fb.ok).toBe(true);
    expect(tg.ok).toBe(true);
    expect(
      validateCommunityPostUrl('https://malicious.example.com/phish').ok,
    ).toBe(false);
  });
});
