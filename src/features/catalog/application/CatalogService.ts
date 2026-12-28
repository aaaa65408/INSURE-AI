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
import {
  resolveHistoricalVersion,
  type HistoricalProductVersion,
  type ProductHistoryGap,
  type VersionResolution,
} from '@features/catalog/domain/historicalVersion';
import type { DateBasis } from '@shared/ports/versionPicker';

export interface CatalogFilters {
  companies: CompanyOption[];
  categories: CategoryOption[];
}

export interface ProductOverview {
  detail: ProductDetail;
  versions: HistoricalProductVersion[];
  gaps: ProductHistoryGap[];
}

export const PAGE_SIZE = 20;

export class CatalogService {
  constructor(
    private readonly catalog: CatalogReadRepository,
    private readonly history: ProductHistoryRepository,
  ) {}

  search(query: Omit<ProductQuery, 'limit' | 'offset'>, offset: number, signal?: AbortSignal): Promise<Page<ProductListItem>> {
    return this.catalog.searchProducts({ ...query, limit: PAGE_SIZE, offset }, signal);
  }

  async loadFilters(signal?: AbortSignal): Promise<CatalogFilters> {
    const [companies, categories] = await Promise.all([this.catalog.listCompanies(signal), this.catalog.listCategories(signal)]);
    return { companies, categories };
  }

  /** Null when the product does not exist or is not verified yet. */
  async loadOverview(productId: string, signal?: AbortSignal): Promise<ProductOverview | null> {
    const detail = await this.catalog.getProduct(productId, signal);
    if (!detail) return null;
    const [versions, gaps] = await Promise.all([
      this.history.listVersions(productId, signal),
      this.history.listGaps(productId, signal),
    ]);
    return { detail, versions: sortNewestFirst(versions), gaps };
  }

  listDocuments(productId: string, versionId: string, signal?: AbortSignal): Promise<VersionDocument[]> {
    return this.history.listDocuments(productId, versionId, signal);
  }

  async findApplicableVersion(productId: string, basis: DateBasis, date: string, signal?: AbortSignal): Promise<VersionResolution> {
    const versions = await this.history.listVersions(productId, signal);
    return resolveHistoricalVersion({
      versions,
      contractStartDate: basis === 'contract_start' ? date : undefined,
      eventDate: basis === 'event' ? date : undefined,
    });
  }
}

export function sortNewestFirst(versions: HistoricalProductVersion[]): HistoricalProductVersion[] {
  return [...versions].sort((a, b) => (b.wordingEffectiveFrom ?? '').localeCompare(a.wordingEffectiveFrom ?? ''));
}
