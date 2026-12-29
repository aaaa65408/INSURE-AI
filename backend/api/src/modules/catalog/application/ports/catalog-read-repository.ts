import type {
  InsuranceCompanySummary,
  InsuranceCategorySummary,
  ProductDetail,
  ProductVersionSummary
} from "../../domain/catalog-records.js";

export interface CatalogReadRepository {
  listCompanies(): Promise<InsuranceCompanySummary[]>;
  listCategories(): Promise<InsuranceCategorySummary[]>;
  getVerifiedProduct(productId: string): Promise<ProductDetail | null>;
  listVerifiedProductVersions(productId: string): Promise<ProductVersionSummary[]>;
}
