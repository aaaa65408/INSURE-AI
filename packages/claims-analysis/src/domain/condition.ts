export type ConditionType =
  | 'diagnosis_definition' | 'procedure_definition' | 'hospitalization'
  | 'waiting_period' | 'exclusion' | 'benefit_limit'
  | 'required_document' | 'other';

export type ConditionOutcome =
  | 'potentially_satisfied' | 'not_satisfied' | 'unknown' | 'not_applicable';

export type PolicyCondition = {
  key: string;
  type: ConditionType;
  description: string;
  factKey?: string;
  expectedValue?: string | number | boolean;
  source: PolicyCitation[];
  requiredDocuments: string[];
  reviewed: boolean;
};

export type PolicyCitation = {
  productVersionId: string;
  documentId: string;
  documentTitle: string;
  pageNumber: number;
  clauseId: string;
  clauseCode?: string;
};
