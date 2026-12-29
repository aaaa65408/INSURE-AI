import type { MedicalKnowledgeRepository, MedicalSearchMatch } from '../domain/medical-repository';
import { normalizeMedicalQuery } from './normalize-medical-query';

export type MedicalSearchResult = {
  query: string;
  normalizedQuery: string;
  matches: MedicalSearchMatch[];
  warnings: string[];
};

export class SearchMedicalKnowledge {
  constructor(private readonly repository: MedicalKnowledgeRepository) {}

  async byName(input: string, limit = 20): Promise<MedicalSearchResult> {
    const normalized = normalizeMedicalQuery(input);
    if (!normalized) throw new Error('Search query is required');
    const boundedLimit = Math.min(Math.max(limit, 1), 50);
    const matches = await this.repository.searchNames(normalized, boundedLimit);
    return {
      query: input,
      normalizedQuery: normalized,
      matches,
      warnings: matches.length === 0 ? ['找不到已收錄的醫學名稱；請嘗試正式名稱或代碼。'] : [],
    };
  }

  async byCode(code: string, systemKey?: string, release?: string): Promise<MedicalSearchMatch[]> {
    const normalized = normalizeMedicalQuery(code);
    if (!normalized) throw new Error('Code is required');
    return this.repository.findByCode(normalized, systemKey, release);
  }
}
