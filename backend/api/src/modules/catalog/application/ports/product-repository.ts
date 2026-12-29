import type { ProductSearchCriteria, ProductSummary } from "../../domain/product-summary.js";

export interface ProductRepository {
  search(criteria: ProductSearchCriteria): Promise<{
    readonly items: ProductSummary[];
    readonly total: number;
  }>;
}
