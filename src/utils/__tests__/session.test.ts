// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from 'vitest';
import {
  getAlertCooldownRemainingMs,
  getAnonymousSessionId,
  getHashedSessionId,
  recordAlertPosted,
} from '../session';

describe('session helpers', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('persists anonymous session id and computes stable hash', async () => {
    const id1 = getAnonymousSessionId();
    const id2 = getAnonymousSessionId();
    expect(id1).toBe(id2);

    const hash1 = await getHashedSessionId();
    const hash2 = await getHashedSessionId();
    expect(hash1).toBe(hash2);
    expect(hash1.length).toBeGreaterThanOrEqual(8);
  });

  it('tracks 15-minute alert cooldown after posting', () => {
    expect(getAlertCooldownRemainingMs()).toBe(0);
    recordAlertPosted();
    const remaining = getAlertCooldownRemainingMs();
    expect(remaining).toBeGreaterThan(14 * 60_000);
    expect(remaining).toBeLessThanOrEqual(15 * 60_000);
  });
});
