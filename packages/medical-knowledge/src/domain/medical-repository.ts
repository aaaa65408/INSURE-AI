import type { MedicalConcept } from './medical-concept';
import type { CodeAssignment } from './code-assignment';

export type MedicalSearchMatch = {
  concept: MedicalConcept;
  matchedName: string;
  matchType: 'canonical' | 'synonym' | 'colloquial' | 'historical' | 'code';
  codes: CodeAssignment[];
};

export interface MedicalKnowledgeRepository {
  searchNames(query: string, limit: number): Promise<MedicalSearchMatch[]>;
  findByCode(code: string, codeSystemKey?: string, release?: string): Promise<MedicalSearchMatch[]>;
}
