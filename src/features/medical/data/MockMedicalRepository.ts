import { CONCEPTS, type ConceptFixture } from '@features/medical/data/medicalFixtures';
import type { MatchType, MedicalEntry, MedicalKnowledgeRepository } from '@features/medical/domain/medicalModels';
import { mockDelay } from '@shared/utils/mockDelay';

function match(fixture: ConceptFixture, query: string): { matchedName: string; matchType: MatchType } | null {
  const hit = (name: string) => name.toLowerCase().includes(query) || query.includes(name.toLowerCase());
  const name = fixture.entry.concept.canonicalName;
  if (hit(name)) return { matchedName: name, matchType: 'canonical' };
  const code = fixture.entry.codes.find((item) => item.code.toLowerCase() === query || item.code.toLowerCase().startsWith(query));
  if (code && query.length >= 3) return { matchedName: code.code, matchType: 'code' };
  const synonym = fixture.synonyms.find(hit);
  if (synonym) return { matchedName: synonym, matchType: 'synonym' };
  const colloquial = fixture.colloquial.find(hit);
  return colloquial ? { matchedName: colloquial, matchType: 'colloquial' } : null;
}

export class MockMedicalRepository implements MedicalKnowledgeRepository {
  async search(normalizedQuery: string, limit: number, signal?: AbortSignal): Promise<MedicalEntry[]> {
    await mockDelay(signal);
    const results: MedicalEntry[] = [];
    for (const fixture of CONCEPTS) {
      const found = normalizedQuery ? match(fixture, normalizedQuery) : null;
      if (found) results.push({ ...fixture.entry, ...found });
    }
    return results.slice(0, limit);
  }
}

export const medicalRepository: MedicalKnowledgeRepository = new MockMedicalRepository();
