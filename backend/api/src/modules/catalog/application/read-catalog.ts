import type { CatalogReadRepository } from "./ports/catalog-read-repository.js";

export class ReadCatalog {
  constructor(private readonly repository: CatalogReadRepository) {}

  listCompanies() {
    return this.repository.listCompanies();
  }

  listCategories() {
    return this.repository.listCategories();
  }

  getProduct(productId: string) {
    return this.repository.getVerifiedProduct(productId);
  }

  listProductVersions(productId: string) {
    return this.repository.listVerifiedProductVersions(productId);
  }
}
