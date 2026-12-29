import type { ProductRepository } from "./ports/product-repository.js";
import type { ProductSearchCriteria } from "../domain/product-summary.js";

export class SearchProducts {
  constructor(private readonly repository: ProductRepository) {}

  execute(criteria: ProductSearchCriteria) {
    return this.repository.search(criteria);
  }
}
