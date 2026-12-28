import { CLAUSE_INDEX, CONCEPT_INDEX, PRODUCT_INDEX } from '@features/search/data/searchFixtures';
import { matchesQuery, type ConceptHit, type GlobalSearchRepository, type GlobalSearchResult } from '@features/search/domain/searchModels';
import { mockDelay } from '@shared/utils/mockDelay';

/** Sample index until the production search adapter (tokenizer, full-text, semantic) exists. */
export class MockSearchRepository implements GlobalSearchRepository {
  async search(query: string, signal?: AbortSignal): Promise<GlobalSearchResult> {
    await mockDelay(signal, 420);
    const concepts: ConceptHit[] = [];
    for (const entry of CONCEPT_INDEX) {
      const matchedName = entry.names.find((name) => matchesQuery(name, query) || query.includes(name));
      if (matchedName) concepts.push({ ...entry.hit, matchedName });
    }
    return {
      products: PRODUCT_INDEX.filter((entry) => matchesQuery(entry.text, query)).map((entry) => entry.hit),
      clauses: CLAUSE_INDEX.filter((entry) => matchesQuery(entry.text, query)).map((entry) => entry.hit),
      concepts,
    };
  }
}

export const searchRepository: GlobalSearchRepository = new MockSearchRepository();
