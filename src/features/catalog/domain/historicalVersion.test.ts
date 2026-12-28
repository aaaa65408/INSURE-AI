import { describe, expect, it } from 'vitest';
import { resolveHistoricalVersion, type HistoricalProductVersion } from './historicalVersion';

const version = (label: string, from: string, to?: string, reviewStatus: HistoricalProductVersion['reviewStatus'] = 'reviewed') =>
  ({
    productId: 'p',
    productVersionId: `p-${label}`,
    versionLabel: label,
    wordingEffectiveFrom: from,
    wordingEffectiveTo: to,
    salesStatus: 'open',
    reviewStatus,
  }) satisfies HistoricalProductVersion;

const v1 = version('1.0', '2015-01-01', '2018-06-30');
const v2 = version('2.0', '2018-07-01');

describe('resolveHistoricalVersion', () => {
  it('finds the single version whose wording period covers the contract start date', () => {
    const result = resolveHistoricalVersion({ versions: [v1, v2], contractStartDate: '2016-05-20' });
    expect(result.status).toBe('resolved');
    expect(result.selected?.versionLabel).toBe('1.0');
    expect(result.reasons[0]).toContain('仍須核對批註及個別契約');
  });

  it('uses the event date when no contract start date is given', () => {
    expect(resolveHistoricalVersion({ versions: [v1, v2], eventDate: '2024-01-01' }).selected?.versionLabel).toBe('2.0');
  });

  it('returns every candidate and selects none when wording periods overlap', () => {
    const overlapping = version('1.4', '2018-04-01');
    const result = resolveHistoricalVersion({ versions: [v1, overlapping], contractStartDate: '2018-05-01' });
    expect(result.status).toBe('ambiguous');
    expect(result.selected).toBeUndefined();
    expect(result.candidates.map((item) => item.versionLabel)).toEqual(['1.0', '1.4']);
  });

  it('does not fall back to the newest version when no version covers the date', () => {
    const result = resolveHistoricalVersion({ versions: [v1, v2], contractStartDate: '2010-01-01' });
    expect(result.status).toBe('unresolved');
    expect(result.selected).toBeUndefined();
    expect(result.candidates).toEqual([]);
  });

  it('ignores versions that have not been reviewed', () => {
    const pending = version('0.9', '2010-01-01', '2014-12-31', 'pending_review');
    expect(resolveHistoricalVersion({ versions: [pending, v1], contractStartDate: '2012-01-01' }).status).toBe('unresolved');
  });

  it('reports a conflict that needs a human when sources contradict each other', () => {
    const conflicting = version('3.0', '2023-01-01', undefined, 'conflict');
    const result = resolveHistoricalVersion({ versions: [v1, v2, conflicting], contractStartDate: '2016-05-20' });
    expect(result.status).toBe('conflict');
    expect(result.selected).toBeUndefined();
  });
});
