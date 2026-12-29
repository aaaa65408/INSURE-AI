import type { ConditionOutcome, PolicyCitation } from './condition';

export type ConditionResult = {
  conditionKey: string;
  outcome: ConditionOutcome;
  explanation: string;
  evidence: PolicyCitation[];
  missingFacts: string[];
};

export type ClaimAnalysisResult = {
  status: 'potentially_eligible' | 'not_eligible_on_known_facts' | 'insufficient_information' | 'requires_human_review';
  summary: string;
  conditions: ConditionResult[];
  requiredDocuments: { documentType: string; reason: string }[];
  limitations: string[];
};
