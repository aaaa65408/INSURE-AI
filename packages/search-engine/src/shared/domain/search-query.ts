export type SearchDateContext = {
  contractStartDate?: string;
  eventDate?: string;
};

export type SearchFilters = {
  companyId?: string;
  productId?: string;
  categoryId?: string;
  dateContext?: SearchDateContext;
  verifiedOnly: true;
  limit: number;
};

export type SearchQuery = {
  originalText: string;
  normalizedText: string;
  terms: string[];
  expandedTerms: string[];
  filters: SearchFilters;
};
