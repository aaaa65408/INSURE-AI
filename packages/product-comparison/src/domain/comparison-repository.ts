import type { DimensionEvidence } from './comparison-dimension';

export type ProductVersionSelection = {
  productId: string;
  productVersionId: string;
};

export interface ComparisonRepository {
  loadDimensionEvidence(
    selections: ProductVersionSelection[],
    dimensions: string[],
  ): Promise<DimensionEvidence[]>;
}
