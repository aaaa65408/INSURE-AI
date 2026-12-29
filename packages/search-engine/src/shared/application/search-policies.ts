import type { SearchQuery } from '../domain/search-query';
import type { SearchEvidence, RankedEvidence } from '../domain/search-evidence';
import type { PolicySearchRepository } from '../domain/search-repository';
import type { SynonymProvider } from '../domain/synonym-provider';
import { expandSynonyms } from './expand-synonyms';
import { rankEvidence } from './rank-evidence';

export type SearchPoliciesInput = { text: string; query: SearchQuery };
export type SearchPoliciesResult = {
  results: RankedEvidence[];
  retrieval: { exactCount: number; fullTextCount: number; semanticCount: number };
  warnings: string[];
};

export class SearchPolicies {
  constructor(
    private readonly repository: PolicySearchRepository,
    private readonly synonyms: SynonymProvider,
  ) {}

  async execute(input: SearchPoliciesInput): Promise<SearchPoliciesResult> {
    const expanded = await expandSynonyms(input.query, this.synonyms);
    const [exact, fullText, semantic] = await Promise.all([
      this.repository.searchExact(expanded),
      this.repository.searchFullText(expanded),
      this.repository.searchSemantic(expanded),
    ]);

    const all: SearchEvidence[] = [...exact, ...fullText, ...semantic];
    const results = rankEvidence(expanded, all);
    const warnings: string[] = [];
    if (results.length === 0) warnings.push('沒有找到可供引用的已核實條款。');
    if (!expanded.filters.dateContext?.contractStartDate && !expanded.filters.dateContext?.eventDate) {
      warnings.push('未提供契約或事故日期，歷史版本適用性尚未確認。');
    }
    return {
      results,
      retrieval: { exactCount: exact.length, fullTextCount: fullText.length, semanticCount: semantic.length },
      warnings,
    };
  }
}
