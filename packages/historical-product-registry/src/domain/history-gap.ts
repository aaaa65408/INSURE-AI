export type HistoryGapStatus = 'unknown' | 'not_found_after_search' | 'not_applicable' | 'conflicting_sources';
export type ProductHistoryGap = {
  productId: string;
  productVersionId?: string;
  fieldKey: string;
  status: HistoryGapStatus;
  searchNotes?: string;
  lastCheckedAt?: string;
};
