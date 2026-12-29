import type { HistoricalProductVersion } from '../domain/historical-version';

export type ProductTimelineEvent = {
  date?: string;
  type: string;
  label: string;
  versionId?: string;
  reviewStatus: string;
};

export function buildProductTimeline(versions: HistoricalProductVersion[]): ProductTimelineEvent[] {
  const events: ProductTimelineEvent[] = [];
  for (const version of versions) {
    if (version.salesStartDate) events.push({
      date: version.salesStartDate, type: 'sales_start', label: `${version.versionLabel} 開始銷售`,
      versionId: version.productVersionId, reviewStatus: version.reviewStatus,
    });
    if (version.salesEndDate) events.push({
      date: version.salesEndDate, type: 'sales_end', label: `${version.versionLabel} 停止銷售`,
      versionId: version.productVersionId, reviewStatus: version.reviewStatus,
    });
    if (version.wordingEffectiveFrom) events.push({
      date: version.wordingEffectiveFrom, type: 'wording_effective', label: `${version.versionLabel} 條款適用`,
      versionId: version.productVersionId, reviewStatus: version.reviewStatus,
    });
  }
  return events.sort((a, b) => (a.date ?? '9999-12-31').localeCompare(b.date ?? '9999-12-31'));
}
