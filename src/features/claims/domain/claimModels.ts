import type { PickedVersion } from '@shared/ports/versionPicker';

/** Result types aligned with packages/claims-analysis. */
export type ConditionType =
  | 'diagnosis_definition'
  | 'procedure_definition'
  | 'hospitalization'
  | 'waiting_period'
  | 'exclusion'
  | 'benefit_limit'
  | 'required_document'
  | 'other';

export type ConditionOutcome = 'potentially_satisfied' | 'not_satisfied' | 'unknown' | 'not_applicable';

export interface PolicyCitation {
  productVersionId: string;
  documentId: string;
  documentTitle: string;
  pageNumber: number;
  clauseId: string;
  clauseCode?: string;
}

export interface PolicyCondition {
  key: string;
  type: ConditionType;
  description: string;
  factKey?: string;
  expectedValue?: string | number | boolean;
  source: PolicyCitation[];
  requiredDocuments: string[];
  reviewed: boolean;
}

export interface ConditionResult {
  conditionKey: string;
  outcome: ConditionOutcome;
  explanation: string;
  evidence: PolicyCitation[];
  missingFacts: string[];
}

export type ClaimStatus =
  | 'potentially_eligible'
  | 'not_eligible_on_known_facts'
  | 'insufficient_information'
  | 'requires_human_review';

export interface ClaimAnalysisResult {
  status: ClaimStatus;
  summary: string;
  conditions: ConditionResult[];
  requiredDocuments: { documentType: string; reason: string }[];
  limitations: string[];
}

export type ClaimType = 'hospitalization' | 'surgery' | 'outpatient' | 'accident';
export type TriState = 'yes' | 'no' | 'unsure';
export type ClaimDocumentType = 'diagnosis_certificate' | 'receipt' | 'surgery_record' | 'discharge_summary' | 'other';

export interface ClaimFacts {
  claimType: ClaimType;
  diagnosis: string;
  eventDate: string;
  contractStartDate: string;
  hospitalDays: number | null;
  hadSurgery: TriState;
  preExisting: TriState;
}

export interface ClaimDocument {
  id: string;
  name: string;
  sizeBytes: number;
  documentType: ClaimDocumentType;
}

export const CLAIM_STEPS = ['商品與版本', '事故資訊', '相關條款', '相關文件', '分析結果'] as const;

export interface ClaimDraft {
  id: string;
  title: string;
  /** 1-based step the user reached. */
  step: number;
  picked: PickedVersion | null;
  facts: ClaimFacts;
  selectedConditionKeys: string[];
  documents: ClaimDocument[];
  result: ClaimAnalysisResult | null;
  updatedAt: string;
}

export interface ClaimAnalysisRepository {
  loadConditions(picked: PickedVersion, signal?: AbortSignal): Promise<PolicyCondition[]>;
  analyze(draft: ClaimDraft, signal?: AbortSignal): Promise<ClaimAnalysisResult>;
}

export interface ClaimDraftRepository {
  load(): ClaimDraft[];
  save(drafts: readonly ClaimDraft[]): void;
}

export const emptyFacts = (): ClaimFacts => ({
  claimType: 'hospitalization',
  diagnosis: '',
  eventDate: '',
  contractStartDate: '',
  hospitalDays: null,
  hadSurgery: 'unsure',
  preExisting: 'unsure',
});
