import type { ComparisonDimensionKey, ComparisonStatus, DimensionEvidence } from './comparison-dimension';

export type ProductDimensionResult = {
  productId: string;
  productVersionId: string;
  productName: string;
  versionLabel: string;
  status: ComparisonStatus;
  summary: string;
  evidence: DimensionEvidence[];
};

export type ComparisonDimensionResult = {
  dimension: ComparisonDimensionKey;
  label: string;
  products: ProductDimensionResult[];
  overallStatus: ComparisonStatus;
  notes: string[];
};

export type ProductComparisonResult = {
  sessionId?: string;
  generatedAt: string;
  engineVersion: string;
  products: { productId: string; productVersionId: string; productName: string; versionLabel: string }[];
  dimensions: ComparisonDimensionResult[];
  limitations: string[];
};
