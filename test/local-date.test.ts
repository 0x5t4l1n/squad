/**
 * Human-facing date stamps use the local date, not UTC (#2457).
 *
 * 2026-11-10T03:30:00Z is the evening of 2026-11-09 in Los Angeles: the UTC date is already
 * "tomorrow" while the user's calendar still says the 9th.
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { localDateStamp, localTimestampStamp } from '@bradygaster/squad-sdk';
import { serializeHistoryAppend } from '../packages/squad-sdk/src/state/io/history-io.js';

const EVENING_UTC = '2026-11-10T03:30:00Z';

describe('local date stamps (#2457)', () => {
  const originalTz = process.env.TZ;

  beforeEach(() => {
    process.env.TZ = 'America/Los_Angeles';
    vi.useFakeTimers();
    vi.setSystemTime(new Date(EVENING_UTC));
  });

  afterEach(() => {
    vi.useRealTimers();
    if (originalTz === undefined) delete process.env.TZ;
    else process.env.TZ = originalTz;
  });

  it('localDateStamp returns the local calendar date, not the UTC date', () => {
    expect(new Date().toISOString().slice(0, 10)).toBe('2026-11-10'); // UTC is already the 10th
    expect(localDateStamp()).toBe('2026-11-09');
  });

  it('localDateStamp formats an explicit date with zero-padded month and day', () => {
    expect(localDateStamp(new Date(2026, 0, 5, 12))).toBe('2026-01-05');
  });

  it('localTimestampStamp uses local date and time, matching localDateStamp', () => {
    // 03:30 UTC is 19:30 PST on the previous day
    expect(localTimestampStamp()).toBe('2026-11-09T19-30-00');
    expect(localTimestampStamp().slice(0, 10)).toBe(localDateStamp());
  });

  it('history entries are stamped with the local date', () => {
    expect(serializeHistoryAppend('Learnings', 'Learned something.')).toContain('### 2026-11-09\n');
  });
});
