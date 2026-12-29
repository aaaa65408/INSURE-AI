import type { PolicySearchRepository } from '../domain/search-repository';
import type { SearchQuery } from '../domain/search-query';
import type { SearchEvidence } from '../domain/search-evidence';

export class InMemorySearchRepository implements PolicySearchRepository {
  constructor(private readonly evidence: SearchEvidence[] = []) {}

  async searchFullText(query: SearchQuery): Promise<SearchEvidence[]> {
    return this.evidence.filter((item) =>
      query.expandedTerms.some((term) => item.excerpt.includes(term) || (item.clauseTitle ?? '').includes(term)),
    );
  }

  async searchExact(query: SearchQuery): Promise<SearchEvidence[]> {
    return this.evidence.filter((item) =>
      query.normalizedText.length > 0 && item.excerpt.includes(query.originalText),
    );
  }

  async searchSemantic(_query: SearchQuery): Promise<SearchEvidence[]> {
    return [];
  }
}
