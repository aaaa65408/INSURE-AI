import type { CatalogReadRepository, ProductHistoryRepository } from '@features/catalog/domain/CatalogRepositories';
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
import { AppError } from '@shared/errors/AppError';
import { apiRequest } from '@shared/infrastructure/http/apiClient';

/** DTOs of the existing catalog API. */
interface ProductSummaryDto {
  id: string;
  companyName: string;
  productName: string;
  categoryCode: string;
  currentVersionLabel: string | null;
}

interface ProductVersionDto {
  id: string;
  versionLabel: string;
  approvalOrFilingNumber: string | null;
  contractEffectiveFrom: string | null;
  contractEffectiveTo: string | null;
  salesFrom: string | null;
  salesTo: string | null;
  isCurrentlyOffered: boolean;
}

const SOURCE = '已核實商品目錄';

/**
 * Catalog API adapter. The API filters by keyword and category only; company and
 * sales status are not part of ProductSummary, so those stay unknown in the list.
 */
export class HttpCatalogRepository implements CatalogReadRepository, ProductHistoryRepository {
  async searchProducts(query: ProductQuery, signal?: AbortSignal): Promise<Page<ProductListItem>> {
    const response = await apiRequest<{ items: ProductSummaryDto[]; page: { limit: number; offset: number; total: number } }>(
      '/api/v1/catalog/products',
      { query: { keyword: query.keyword, categoryCode: query.categoryCode, limit: query.limit, offset: query.offset }, signal },
    );
    const items = response.items
      .filter((item) => !query.companyName || item.companyName === query.companyName)
      .map<ProductListItem>((item) => ({
        id: item.id,
        productName: item.productName,
        productCode: null,
        companyName: item.companyName,
        categoryCode: item.categoryCode,
        currentVersionLabel: item.currentVersionLabel,
        status: 'unknown',
        effectiveFrom: null,
        effectiveTo: null,
        sourceLabel: SOURCE,
      }));
    return { items, total: response.page.total, limit: response.page.limit, offset: response.page.offset };
  }

  async listCompanies(signal?: AbortSignal): Promise<CompanyOption[]> {
    const response = await apiRequest<{ items: { id: string; companyName: string }[] }>('/api/v1/catalog/companies', { signal });
    return response.items.map((item) => ({ id: item.id, name: item.companyName }));
  }

  async listCategories(signal?: AbortSignal): Promise<CategoryOption[]> {
    const response = await apiRequest<{ items: { id: string; categoryCode: string; categoryName: string }[] }>(
      '/api/v1/catalog/categories',
      { signal },
    );
    return response.items.map((item) => ({ id: item.id, code: item.categoryCode, name: item.categoryName }));
  }

  async getProduct(productId: string, signal?: AbortSignal): Promise<ProductDetail | null> {
    try {
      return await apiRequest<ProductDetail>(`/api/v1/catalog/products/${encodeURIComponent(productId)}`, { signal });
    } catch (error) {
      if (error instanceof AppError && error.code === 'NOT_FOUND') return null;
      throw error;
    }
  }

  async listVersions(productId: string, signal?: AbortSignal): Promise<HistoricalProductVersion[]> {
    const response = await apiRequest<{ items: ProductVersionDto[] }>(
      `/api/v1/catalog/products/${encodeURIComponent(productId)}/versions`,
      { signal },
    );
    return response.items.map((item) => ({
      productId,
      productVersionId: item.id,
      versionLabel: item.versionLabel,
      salesStartDate: item.salesFrom ?? undefined,
      salesEndDate: item.salesTo ?? undefined,
      wordingEffectiveFrom: item.contractEffectiveFrom ?? undefined,
      wordingEffectiveTo: item.contractEffectiveTo ?? undefined,
      regulatoryReference: item.approvalOrFilingNumber ?? undefined,
      salesStatus: item.isCurrentlyOffered ? 'open' : item.salesTo ? 'closed' : 'unknown',
      // The read endpoints return verified catalog records only.
      reviewStatus: 'reviewed',
    }));
  }

  /** The API has no gap registry yet; missing fields are shown as 未知 by the UI. */
  async listGaps(): Promise<ProductHistoryGap[]> {
    return [];
  }

  /** The API has no "documents of a version" listing yet. */
  async listDocuments(): Promise<VersionDocument[]> {
    return [];
  }
}
