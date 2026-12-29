import type { SearchQuery } from '../domain/search-query';
import type { SearchEvidence, RankedEvidence } from '../domain/search-evidence';

export function rankEvidence(query: SearchQuery, candidates: SearchEvidence[]): RankedEvidence[] {
  const terms = query.expandedTerms;
  const ranked = candidates
    .filter((item) => item.verified)
    .map((item) => {
      const haystack = `${item.clauseCode ?? ''} ${item.clauseTitle ?? ''} ${item.excerpt}`.toLocaleLowerCase('zh-TW');
      const reasons: string[] = [];
      let score = 0;

      if (query.normalizedText && haystack.includes(query.normalizedText)) {
        score += 100;
        reasons.push('exact_phrase');
      }
      for (const term of terms) {
        if (term && haystack.includes(term.toLocaleLowerCase('zh-TW'))) {
          score += 10;
          reasons.push(`term:${term}`);
        }
      }
      if (item.clauseCode && query.originalText.includes(item.clauseCode)) {
        score += 150;
        reasons.push('clause_code');
      }
      if (query.filters.productId === item.productId) {
        score += 30;
        reasons.push('product_filter_match');
      }
      return { ...item, score, reasons: [...new Set(reasons)] };
    });

  const deduped = new Map<string, RankedEvidence>();
  for (const item of ranked) {
    const key = `${item.versionId}:${item.clauseId}`;
    const current = deduped.get(key);
    if (!current || item.score > current.score) deduped.set(key, item);
  }

  return [...deduped.values()]
    .sort((a, b) => b.score - a.score || a.pageNumber - b.pageNumber)
    .slice(0, query.filters.limit);
}
