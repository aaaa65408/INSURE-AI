import { DIRECTORY, EVIDENCE } from '@features/compare/data/comparisonFixtures';
import type {
  CompareDirectory,
  CompareProductInfo,
  ComparisonDimensionKey,
  ComparisonRepository,
  DimensionEvidence,
  ProductVersionSelection,
} from '@features/compare/domain/comparisonModels';
import { mockDelay } from '@shared/utils/mockDelay';

/** Page of each clause in the sample wording, the same in every sample document. */
const PAGE_OF: Record<number, number> = { 4: 5, 5: 6, 6: 7, 7: 8, 12: 12, 18: 15, 20: 17 };

export class MockComparisonRepository implements ComparisonRepository, CompareDirectory {
  async describe(productIds: string[], signal?: AbortSignal): Promise<CompareProductInfo[]> {
    await mockDelay(signal, 150);
    return productIds.flatMap((id) => DIRECTORY.filter((product) => product.productId === id));
  }

  async loadDimensionEvidence(selections: ProductVersionSelection[], dimensions: string[], signal?: AbortSignal): Promise<DimensionEvidence[]> {
    await mockDelay(signal, 450);
    const rows: DimensionEvidence[] = [];
    for (const selection of selections) {
      const fixture = EVIDENCE.find((item) => item.versionId === selection.productVersionId);
      const product = DIRECTORY.find((item) => item.productId === selection.productId);
      const version = product?.versions.find((item) => item.versionId === selection.productVersionId);
      if (!fixture || !product || !version) continue;
      for (const dimension of dimensions as ComparisonDimensionKey[]) {
        const cell = fixture.cells[dimension];
        if (!cell) continue;
        const [normalizedValue, unit, description, clauseNo] = cell;
        const page = PAGE_OF[clauseNo] ?? 0;
        rows.push({
          dimension,
          normalizedValue,
          unit,
          description,
          reviewed: fixture.reviewed,
          evidence: [
            {
              productId: product.productId,
              productVersionId: version.versionId,
              productName: product.productName,
              versionLabel: version.versionLabel,
              documentId: `doc-${version.versionId}`,
              documentTitle: `保單條款（${version.versionLabel}）`,
              clauseId: `c${clauseNo}`,
              clauseCode: clauseNo ? `第 ${clauseNo} 條` : undefined,
              pageNumber: page,
              reviewed: fixture.reviewed,
            },
          ],
        });
      }
    }
    return rows;
  }
}
