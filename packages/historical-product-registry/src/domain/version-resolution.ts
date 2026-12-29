import type { HistoricalProductVersion } from './historical-version';

export type VersionResolutionStatus = 'resolved' | 'ambiguous' | 'unresolved' | 'conflict';
export type VersionResolution = {
  status: VersionResolutionStatus;
  selected?: HistoricalProductVersion;
  candidates: HistoricalProductVersion[];
  reasons: string[];
};

export function resolveHistoricalVersion(input: {
  versions: HistoricalProductVersion[];
  contractStartDate?: string;
  eventDate?: string;
}): VersionResolution {
  const reviewed = input.versions.filter((v) => v.reviewStatus === 'reviewed');
  if (input.versions.some((v) => v.reviewStatus === 'conflict')) {
    return { status: 'conflict', candidates: [], reasons: ['存在互相矛盾的歷史來源，需人工查核。'] };
  }
  const date = input.contractStartDate ?? input.eventDate;
  if (!date) return { status: 'unresolved', candidates: reviewed, reasons: ['缺少契約起始日及事故日期。'] };

  const candidates = reviewed.filter((v) => {
    const from = v.wordingEffectiveFrom;
    const to = v.wordingEffectiveTo;
    return Boolean(from && from <= date && (!to || date <= to));
  });

  if (candidates.length === 1) {
    return { status: 'resolved', selected: candidates[0], candidates, reasons: ['依已核實的條款適用期間找到唯一候選版本；仍須核對批註及個別契約。'] };
  }
  if (candidates.length > 1) {
    return { status: 'ambiguous', candidates, reasons: ['條款適用期間重疊，不能自動選定版本。'] };
  }
  return { status: 'unresolved', candidates: [], reasons: ['沒有找到符合日期的已核實版本；不得自動使用最新版本。'] };
}
