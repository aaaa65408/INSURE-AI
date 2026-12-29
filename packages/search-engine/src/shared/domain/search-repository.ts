import type { SearchQuery } from './search-query';
import type { SearchEvidence } from './search-evidence';

export interface PolicySearchRepository {
  searchFullText(query: SearchQuery): Promise<SearchEvidence[]>;
  searchExact(query: SearchQuery): Promise<SearchEvidence[]>;
  searchSemantic(query: SearchQuery): Promise<SearchEvidence[]>;
}
