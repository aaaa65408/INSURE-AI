export type HistoricalReviewStatus = 'pending_review' | 'reviewed' | 'conflict' | 'rejected';
export type SalesStatus = 'open' | 'closed' | 'suspended' | 'withdrawn' | 'unknown';

export type HistoricalProductVersion = {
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
};
