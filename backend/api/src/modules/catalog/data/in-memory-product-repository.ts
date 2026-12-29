import type { ProductRepository } from "../application/ports/product-repository.js";
import type { ProductSearchCriteria } from "../domain/product-summary.js";

export class InMemoryProductRepository implements ProductRepository {
  async search(_criteria: ProductSearchCriteria) {
    // Intentionally empty: no fabricated insurance products.
    return { items: [], total: 0 };
  }
}
