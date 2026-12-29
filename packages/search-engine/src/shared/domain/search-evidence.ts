export type SearchEvidence = {
  clauseId: string;
  clauseCode?: string;
  clauseTitle?: string;
  excerpt: string;
  documentId: string;
  documentTitle: string;
  productId: string;
  productName: string;
  companyName: string;
  versionId: string;
  versionLabel: string;
  pageNumber: number;
  verified: boolean;
  effectiveFrom?: string;
  effectiveTo?: string;
  sourceUrl?: string;
};

export type RankedEvidence = SearchEvidence & {
  score: number;
  reasons: string[];
};
