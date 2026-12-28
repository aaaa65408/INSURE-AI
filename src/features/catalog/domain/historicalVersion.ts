/** Types and rule aligned with packages/historical-product-registry. */
export type HistoricalReviewStatus = 'pending_review' | 'reviewed' | 'conflict' | 'rejected';
export type SalesStatus = 'open' | 'closed' | 'suspended' | 'withdrawn' | 'unknown';

export interface HistoricalProductVersion {
  productId: string;
  productVersionId: string;
  versionLabel: string;
  salesStartDate?: string;
  salesEndDate?: string;
  wordingEffectiveFrom?: string;
  wordingEffectiveTo?: string;
  publicationDate?: string;
  regulatoryReference?: string;
  salesStatus: SalesStatus;
  reviewStatus: HistoricalReviewStatus;
}

export type HistoryGapStatus = 'unknown' | 'not_found_after_search' | 'not_applicable' | 'conflicting_sources';

export interface ProductHistoryGap {
  productId: string;
  productVersionId?: string;
  fieldKey: string;
  status: HistoryGapStatus;
  searchNotes?: string;
  lastCheckedAt?: string;
}

export type VersionResolutionStatus = 'resolved' | 'ambiguous' | 'unresolved' | 'conflict';

export interface VersionResolution {
  status: VersionResolutionStatus;
  selected?: HistoricalProductVersion;
  candidates: HistoricalProductVersion[];
  reasons: string[];
}

export interface VersionResolutionInput {
  versions: HistoricalProductVersion[];
  contractStartDate?: string;
  eventDate?: string;
}

/**
 * Finds the wording version that applies on a date. It never falls back to the
 * newest version and never picks between overlapping candidates.
 */
export function resolveHistoricalVersion(input: VersionResolutionInput): VersionResolution {
  const reviewed = input.versions.filter((version) => version.reviewStatus === 'reviewed');
  if (input.versions.some((version) => version.reviewStatus === 'conflict')) {
    return { status: 'conflict', candidates: [], reasons: ['存在互相矛盾的歷史來源，需人工查核。'] };
  }
  const date = input.contractStartDate ?? input.eventDate;
  if (!date) return { status: 'unresolved', candidates: reviewed, reasons: ['缺少契約起始日及事故日期。'] };

  const candidates = reviewed.filter((version) => {
    const from = version.wordingEffectiveFrom;
    const to = version.wordingEffectiveTo;
    return Boolean(from && from <= date && (!to || date <= to));
  });

  if (candidates.length === 1) {
    return {
      status: 'resolved',
      selected: candidates[0],
      candidates,
      reasons: ['依已核實的條款適用期間找到唯一候選版本；仍須核對批註及個別契約。'],
    };
  }
  if (candidates.length > 1) {
    return { status: 'ambiguous', candidates, reasons: ['條款適用期間重疊，不能自動選定版本。'] };
  }
  return { status: 'unresolved', candidates: [], reasons: ['沒有找到符合日期的已核實版本；不得自動使用最新版本。'] };
}
