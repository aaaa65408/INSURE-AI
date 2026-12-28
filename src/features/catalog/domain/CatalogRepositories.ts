import type {
  CategoryOption,
  CompanyOption,
  Page,
  ProductDetail,
  ProductListItem,
  ProductQuery,
  VersionDocument,
} from '@features/catalog/domain/catalogModels';
import type { HistoricalProductVersion, ProductHistoryGap } from '@features/catalog/domain/historicalVersion';

export interface CatalogReadRepository {
  searchProducts(query: ProductQuery, signal?: AbortSignal): Promise<Page<ProductListItem>>;
  listCompanies(signal?: AbortSignal): Promise<CompanyOption[]>;
  listCategories(signal?: AbortSignal): Promise<CategoryOption[]>;
  getProduct(productId: string, signal?: AbortSignal): Promise<ProductDetail | null>;
}

export interface ProductHistoryRepository {
  listVersions(productId: string, signal?: AbortSignal): Promise<HistoricalProductVersion[]>;
  listGaps(productId: string, signal?: AbortSignal): Promise<ProductHistoryGap[]>;
  listDocuments(productId: string, versionId: string, signal?: AbortSignal): Promise<VersionDocument[]>;
}
