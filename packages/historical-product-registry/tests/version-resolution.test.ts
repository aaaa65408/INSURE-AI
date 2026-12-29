import { describe, expect, it } from 'vitest';
import { resolveHistoricalVersion } from '../src/domain/version-resolution';
import type { HistoricalProductVersion } from '../src/domain/historical-version';

const version = (id: string, from: string, to?: string): HistoricalProductVersion => ({
  productId: 'p1', productVersionId: id, versionLabel: id,
  wordingEffectiveFrom: from, wordingEffectiveTo: to,
  salesStatus: 'closed', reviewStatus: 'reviewed',
});

describe('resolveHistoricalVersion', () => {
  it('resolves a unique reviewed wording period', () => {
    const result = resolveHistoricalVersion({
      versions: [version('v1', '2010-01-01', '2019-12-31'), version('v2', '2020-01-01')],
      contractStartDate: '2015-06-01',
    });
    expect(result.status).toBe('resolved');
    expect(result.selected?.productVersionId).toBe('v1');
  });

  it('does not silently choose latest when dates are missing', () => {
    const result = resolveHistoricalVersion({ versions: [version('v1', '2010-01-01')] });
    expect(result.status).toBe('unresolved');
  });

  it('returns ambiguous when effective periods overlap', () => {
    const result = resolveHistoricalVersion({
      versions: [version('v1', '2010-01-01'), version('v2', '2015-01-01')],
      contractStartDate: '2016-01-01',
    });
    expect(result.status).toBe('ambiguous');
  });
});
