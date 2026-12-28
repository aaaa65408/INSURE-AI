import { describe, expect, it } from 'vitest';
import { formatDate, formatPeriod, formatRecentTime } from './format';

describe('formatRecentTime', () => {
  const now = new Date(2026, 2, 14, 21, 0);

  it('shows the time for today, 昨天 for yesterday and month/day for older entries', () => {
    expect(formatRecentTime(new Date(2026, 2, 14, 10, 24).toISOString(), now)).toBe('10:24');
    expect(formatRecentTime(new Date(2026, 2, 13, 23, 59).toISOString(), now)).toBe('昨天');
    expect(formatRecentTime(new Date(2026, 2, 12, 8, 0).toISOString(), now)).toBe('3/12');
  });
});

describe('missing dates', () => {
  it('are shown as 未知 and never replaced by a guessed value', () => {
    expect(formatDate(null)).toBe('未知');
    expect(formatPeriod(null, null)).toBe('未知');
    expect(formatPeriod('2022-01-01', null)).toBe('2022/01/01 – 迄今');
  });
});
