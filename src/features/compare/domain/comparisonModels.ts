/** Types aligned with packages/product-comparison. */
export type ComparisonDimensionKey =
  | 'insured_event'
  | 'diagnosis_definition'
  | 'procedure_definition'
  | 'benefit_type'
  | 'benefit_amount'
  | 'waiting_period'
  | 'survival_period'
  | 'exclusion'
  | 'required_evidence'
  | 'renewal_limit'
  | 'deductible'
  | 'premium';

export type ComparisonStatus = 'same_on_evidence' | 'different' | 'partial_match' | 'unknown' | 'not_applicable' | 'not_comparable';

export interface ClauseEvidence {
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
}

export interface DimensionEvidence {
  dimension: ComparisonDimensionKey;
  normalizedValue?: string | number | boolean;
  unit?: string;
  description?: string;
  evidence: ClauseEvidence[];
  reviewed: boolean;
}

export interface ProductDimensionResult {
  productId: string;
  productVersionId: string;
  productName: string;
  versionLabel: string;
  status: ComparisonStatus;
  summary: string;
  evidence: DimensionEvidence[];
}

export interface ComparisonDimensionResult {
  dimension: ComparisonDimensionKey;
  label: string;
  products: ProductDimensionResult[];
  overallStatus: ComparisonStatus;
  notes: string[];
}

export interface ProductComparisonResult {
  sessionId?: string;
  generatedAt: string;
  engineVersion: string;
  products: { productId: string; productVersionId: string; productName: string; versionLabel: string }[];
  dimensions: ComparisonDimensionResult[];
  limitations: string[];
}

export interface ProductVersionSelection {
  productId: string;
  productVersionId: string;
}

export interface ComparisonRepository {
  loadDimensionEvidence(selections: ProductVersionSelection[], dimensions: string[], signal?: AbortSignal): Promise<DimensionEvidence[]>;
}

export interface VersionChoice {
  versionId: string;
  versionLabel: string;
}

export interface CompareProductInfo {
  productId: string;
  productName: string;
  companyName: string;
  versions: VersionChoice[];
}

/** Product names and selectable versions for the basket. */
export interface CompareDirectory {
  describe(productIds: string[], signal?: AbortSignal): Promise<CompareProductInfo[]>;
}

/** Premiums are shown only for stated conditions and only from verified rate data. */
export interface PremiumConditions {
  age: number;
  gender: 'female' | 'male';
  occupationClass: number;
  paymentMode: 'annual' | 'semiannual' | 'quarterly' | 'monthly';
}

/** Special units understood by the classifier. */
export const UNIT_NOT_APPLICABLE = 'n/a';
export const UNIT_LIST = 'list';
export const LIST_SEPARATOR = '、';
