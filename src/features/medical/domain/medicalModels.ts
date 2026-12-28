/** Types aligned with packages/medical-knowledge. */
export type MedicalConceptType = 'disease' | 'procedure' | 'finding' | 'other';
export type MedicalReviewStatus = 'pending_review' | 'reviewed' | 'retired';

export interface MedicalConcept {
  id: string;
  type: MedicalConceptType;
  canonicalName: string;
  description?: string;
  status: MedicalReviewStatus;
}

export interface CodeAssignment {
  id: string;
  conceptId: string;
  codeSystemId: string;
  code: string;
  displayName: string;
  effectiveFrom?: string;
  effectiveTo?: string;
  status: MedicalReviewStatus;
}

export type MatchType = 'canonical' | 'synonym' | 'colloquial' | 'historical' | 'code';

export interface MedicalSearchMatch {
  concept: MedicalConcept;
  matchedName: string;
  matchType: MatchType;
  codes: CodeAssignment[];
}

/** Link from a concept to a clause definition. Candidates are leads, never confirmed coverage. */
export interface PolicyMapping {
  conceptId: string;
  clauseId: string;
  status: 'candidate' | 'reviewed';
  productVersionId: string;
  documentId: string;
  pageNumber: number;
  productName: string;
  versionLabel: string;
  clauseCode: string;
  definitionSummary: string;
}

export interface MedicalEntry extends MedicalSearchMatch {
  aliases: string[];
  mappings: PolicyMapping[];
}

export interface MedicalKnowledgeRepository {
  search(normalizedQuery: string, limit: number, signal?: AbortSignal): Promise<MedicalEntry[]>;
}

export const CODE_SYSTEM: Record<string, string> = {
  'icd10-cm': 'ICD-10-CM（診斷）',
  'icd10-pcs': 'ICD-10-PCS（處置）',
};

export function normalizeMedicalQuery(input: string): string {
  return input
    .normalize('NFKC')
    .toLocaleLowerCase('zh-TW')
    .replace(/[，。！？、；：,!?;:（）()「」『』【】\s]+/g, ' ')
    .trim();
}

export interface MappingAssessment {
  /** More than one active code in the same code system. */
  codeAmbiguous: boolean;
  /** More than one clause definition. */
  clauseAmbiguous: boolean;
  ambiguous: boolean;
  activeCodes: CodeAssignment[];
}

/**
 * A disease with several codes or several clause definitions is 對應不明確:
 * every candidate is listed and none is chosen automatically.
 */
export function assessMapping(entry: MedicalEntry): MappingAssessment {
  const activeCodes = entry.codes.filter((code) => code.status !== 'retired');
  const perSystem = new Map<string, number>();
  for (const code of activeCodes) perSystem.set(code.codeSystemId, (perSystem.get(code.codeSystemId) ?? 0) + 1);
  const codeAmbiguous = [...perSystem.values()].some((count) => count > 1);
  const clauseAmbiguous = entry.mappings.length > 1;
  return { codeAmbiguous, clauseAmbiguous, ambiguous: codeAmbiguous || clauseAmbiguous, activeCodes };
}
