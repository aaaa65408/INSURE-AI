export type ComparisonDimensionKey =
  | 'insured_event' | 'diagnosis_definition' | 'procedure_definition'
  | 'benefit_type' | 'benefit_amount' | 'waiting_period'
  | 'survival_period' | 'exclusion' | 'required_evidence'
  | 'renewal_limit' | 'deductible' | 'premium';

export type ComparisonStatus =
  | 'same_on_evidence' | 'different' | 'partial_match'
  | 'unknown' | 'not_applicable' | 'not_comparable';

export type ClauseEvidence = {
  productId: string;
  productVersionId: string;
  productName: string;
  versionLabel: string;
  documentId: string;
  documentTitle: string;
  clauseId: string;
  clauseCode?: string;
  pageNumber: number;
  excerpt?: string;
  reviewed: boolean;
};

export type DimensionEvidence = {
  dimension: ComparisonDimensionKey;
  normalizedValue?: string | number | boolean;
  unit?: string;
  description?: string;
  evidence: ClauseEvidence[];
  reviewed: boolean;
};
