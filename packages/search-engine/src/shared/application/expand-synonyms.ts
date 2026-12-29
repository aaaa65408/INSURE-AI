import type { SearchQuery } from '../domain/search-query';
import type { SynonymProvider } from '../domain/synonym-provider';

export async function expandSynonyms(
  query: SearchQuery,
  provider: SynonymProvider,
): Promise<SearchQuery> {
  const expanded = await provider.expand(query.terms);
  return { ...query, expandedTerms: [...new Set([...query.terms, ...expanded])] };
}
