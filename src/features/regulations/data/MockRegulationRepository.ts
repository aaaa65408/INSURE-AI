import { REGULATIONS } from '@features/regulations/data/regulationFixtures';
import { searchRegulations, type Regulation, type RegulationHit, type RegulationRepository } from '@features/regulations/domain/regulationModels';
import { mockDelay } from '@shared/utils/mockDelay';

export class MockRegulationRepository implements RegulationRepository {
  async search(query: string, signal?: AbortSignal): Promise<RegulationHit[]> {
    await mockDelay(signal);
    return searchRegulations(REGULATIONS, query);
  }

  async get(regulationId: string, signal?: AbortSignal): Promise<Regulation | null> {
    await mockDelay(signal);
    return REGULATIONS.find((regulation) => regulation.id === regulationId) ?? null;
  }
}

export const regulationRepository: RegulationRepository = new MockRegulationRepository();
