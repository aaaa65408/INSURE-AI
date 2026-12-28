import type { SalesState, VersionDocumentType } from '@features/catalog/domain/catalogModels';
import type {
  HistoricalReviewStatus,
  HistoryGapStatus,
  ProductHistoryGap,
  SalesStatus,
} from '@features/catalog/domain/historicalVersion';
import type { Tone } from '@shared/ui/Tag';

export const SALES_STATE: Record<SalesState, { label: string; tone: Tone }> = {
  active: { label: '銷售中', tone: 'ok' },
  discontinued: { label: '已停售', tone: 'neutral' },
  unknown: { label: '銷售狀態未知', tone: 'neutral' },
};

export const SALES_STATUS: Record<SalesStatus, { label: string; tone: Tone }> = {
  open: { label: '銷售中', tone: 'ok' },
  closed: { label: '已停售', tone: 'neutral' },
  suspended: { label: '暫停銷售', tone: 'warn' },
  withdrawn: { label: '已下架', tone: 'neutral' },
  unknown: { label: '銷售狀態未知', tone: 'neutral' },
};

export const REVIEW_STATUS: Record<HistoricalReviewStatus, { label: string; tone: Tone }> = {
  reviewed: { label: '已核實', tone: 'ok' },
  pending_review: { label: '未核實', tone: 'warn' },
  conflict: { label: '來源矛盾', tone: 'bad' },
  rejected: { label: '已退回', tone: 'neutral' },
};

/** Explicit data gaps: shown as-is, never replaced with a guess. */
export const GAP_LABEL: Record<HistoryGapStatus, string> = {
  unknown: '未知',
  not_found_after_search: '查無資料',
  not_applicable: '不適用',
  conflicting_sources: '來源矛盾',
};

export const DOCUMENT_TYPE: Record<VersionDocumentType, string> = {
  policy_wording: '保單條款',
  application_form: '要保書',
  benefit_schedule: '給付項目表',
  other: '其他文件',
};

export interface GapAwareValue {
  text: string;
  gap: boolean;
  note?: string;
}

/** A present value wins; otherwise the recorded gap status; otherwise 未知. */
export function gapAware(
  value: string | null | undefined,
  gaps: readonly ProductHistoryGap[],
  fieldKey: string,
  versionId?: string,
): GapAwareValue {
  const gap = gaps.find(
    (item) => item.fieldKey === fieldKey && (item.productVersionId === undefined || item.productVersionId === versionId),
  );
  if (gap?.status === 'conflicting_sources') return { text: GAP_LABEL[gap.status], gap: true, note: gap.searchNotes };
  if (value) return { text: value, gap: false };
  return gap ? { text: GAP_LABEL[gap.status], gap: true, note: gap.searchNotes } : { text: GAP_LABEL.unknown, gap: true };
}
