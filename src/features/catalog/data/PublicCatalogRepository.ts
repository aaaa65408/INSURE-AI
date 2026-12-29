import type { CatalogDataset, CompanyRecord, ProductRecord } from '@features/catalog/data/catalogDataset';
import type { CatalogReadRepository, ProductHistoryRepository } from '@features/catalog/domain/CatalogRepositories';
import {
  toSalesState,
  type CategoryOption,
  type CompanyOption,
  type Page,
  type ProductDetail,
  type ProductListItem,
  type ProductQuery,
  type VersionDocument,
} from '@features/catalog/domain/catalogModels';
import type { HistoricalProductVersion, ProductHistoryGap } from '@features/catalog/domain/historicalVersion';

export type DatasetLoader = (signal?: AbortSignal) => Promise<CatalogDataset>;

const UNKNOWN_CATEGORY = (code: string): CategoryOption => ({ id: `cat-${code}`, code, name: code });

/** Product catalogue read from the public data files on GitHub (or the copy on the device). */
export class PublicCatalogRepository implements CatalogReadRepository, ProductHistoryRepository {
  constructor(private readonly loadDataset: DatasetLoader) {}

  async searchProducts(query: ProductQuery, signal?: AbortSignal): Promise<Page<ProductListItem>> {
    const data = await this.loadDataset(signal);
    const companies = new Map(data.companies.map((company) => [company.id, company]));
    const keyword = query.keyword?.trim().toLowerCase();
    const found = data.products.filter((product) => {
      const companyName = companies.get(product.companyId)?.name ?? '';
      if (keyword && ![product.productName, product.productCode ?? '', companyName].join(' ').toLowerCase().includes(keyword)) return false;
      if (query.categoryCode && product.categoryCode !== query.categoryCode) return false;
      if (query.companyName && companyName !== query.companyName) return false;
      if (query.status && query.status !== 'all' && toSalesState(product.salesStatus) !== query.status) return false;
      return true;
    });
    return {
      items: found.slice(query.offset, query.offset + query.limit).map((product) => toListItem(product, data, companies)),
      total: found.length,
      limit: query.limit,
      offset: query.offset,
    };
  }

  /** Fictional sample insurers first (they are the ones with products today), then the official list. */
  async listCompanies(signal?: AbortSignal): Promise<CompanyOption[]> {
    const { companies } = await this.loadDataset(signal);
    return companies
      .filter((company) => company.sector !== 'reinsurance')
      .map((company) => ({ id: company.id, name: company.name, sample: company.verification === 'sample' }))
      .sort((a, b) => Number(b.sample) - Number(a.sample) || a.name.localeCompare(b.name, 'zh-Hant'));
  }

  async listCategories(signal?: AbortSignal): Promise<CategoryOption[]> {
    return (await this.loadDataset(signal)).categories;
  }

  async getProduct(productId: string, signal?: AbortSignal): Promise<ProductDetail | null> {
    const data = await this.loadDataset(signal);
    const product = data.products.find((item) => item.id === productId);
    if (!product) return null;
    const company = data.companies.find((item) => item.id === product.companyId);
    return {
      id: product.id,
      productName: product.productName,
      productCode: product.productCode,
      status: product.salesStatus,
      firstMarketDate: product.firstMarketDate,
      lastMarketDate: product.lastMarketDate,
      company: { id: product.companyId, name: company?.name ?? '未知' },
      category: data.categories.find((item) => item.code === product.categoryCode) ?? UNKNOWN_CATEGORY(product.categoryCode),
      source: {
        sample: product.verification === 'sample',
        verification: product.verification,
        sourceUrl: product.sourceUrl ?? null,
        officialPdfUrl: product.officialPdfUrl ?? null,
        announcedDate: product.announcedDate ?? null,
        effectiveDate: product.effectiveDate ?? null,
        lastUpdated: product.lastUpdated ?? null,
      },
    };
  }

  async listVersions(productId: string, signal?: AbortSignal): Promise<HistoricalProductVersion[]> {
    const { versions } = await this.loadDataset(signal);
    return versions
      .filter((version) => version.productId === productId)
      .map((version) => ({
        productId: version.productId,
        productVersionId: version.productVersionId,
        versionLabel: version.versionLabel,
        salesStartDate: version.salesStartDate ?? undefined,
        salesEndDate: version.salesEndDate ?? undefined,
        wordingEffectiveFrom: version.wordingEffectiveFrom ?? undefined,
        wordingEffectiveTo: version.wordingEffectiveTo ?? undefined,
        publicationDate: version.publicationDate ?? undefined,
        regulatoryReference: version.regulatoryReference ?? undefined,
        salesStatus: version.salesStatus,
        reviewStatus: version.reviewStatus,
      }));
  }

  async listGaps(productId: string, signal?: AbortSignal): Promise<ProductHistoryGap[]> {
    const { gaps } = await this.loadDataset(signal);
    return gaps
      .filter((gap) => gap.productId === productId)
      .map((gap) => ({
        productId: gap.productId,
        productVersionId: gap.productVersionId ?? undefined,
        fieldKey: gap.fieldKey,
        status: gap.status,
        searchNotes: gap.searchNotes ?? undefined,
        lastCheckedAt: gap.lastCheckedAt ?? undefined,
      }));
  }

  async listDocuments(productId: string, versionId: string, signal?: AbortSignal): Promise<VersionDocument[]> {
    const { documents } = await this.loadDataset(signal);
    return documents
      .filter((document) => document.productId === productId && document.productVersionId === versionId)
      .map((document) => ({
        id: document.id,
        title: document.title,
        documentType: document.documentType,
        pageCount: document.pageCount,
        reviewed: document.reviewed,
        licenseRestricted: document.licenseRestricted,
        readable: document.readable,
        officialPdfUrl: document.officialPdfUrl ?? null,
      }));
  }
}

function toListItem(product: ProductRecord, data: CatalogDataset, companies: Map<string, CompanyRecord>): ProductListItem {
  const current = data.versions.find(
    (version) => version.productId === product.id && version.versionLabel === product.currentVersionLabel,
  );
  const sample = product.verification === 'sample';
  return {
    id: product.id,
    productName: product.productName,
    productCode: product.productCode,
    companyName: companies.get(product.companyId)?.name ?? '未知',
    categoryCode: product.categoryCode,
    currentVersionLabel: product.currentVersionLabel,
    status: toSalesState(product.salesStatus),
    effectiveFrom: current?.wordingEffectiveFrom ?? product.effectiveDate ?? null,
    effectiveTo: current?.wordingEffectiveTo ?? null,
    sourceLabel: sample ? '示範資料' : '官方公開資料',
    sample,
  };
}
