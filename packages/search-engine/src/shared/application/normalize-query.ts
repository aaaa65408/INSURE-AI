import type { SearchQuery, SearchFilters } from '../domain/search-query';

const STOP_WORDS = new Set(['請問', '想問', '幫我', '保險', '條款']);

export function normalizeQuery(text: string, filters: SearchFilters): SearchQuery {
  const normalizedText = text
    .normalize('NFKC')
    .toLocaleLowerCase('zh-TW')
    .replace(/[，。！？、；：,.!?;:（）()「」『』【】\s]+/g, ' ')
    .trim();

  const terms = normalizedText.split(' ').filter(Boolean).filter((term) => !STOP_WORDS.has(term));
  return {
    originalText: text,
    normalizedText,
    terms: [...new Set(terms)],
    expandedTerms: [...new Set(terms)],
    filters: { ...filters, verifiedOnly: true, limit: Math.min(Math.max(filters.limit, 1), 50) },
  };
}
