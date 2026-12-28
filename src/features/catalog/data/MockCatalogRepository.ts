import { CATEGORIES, COMPANIES, PRODUCTS, type ProductFixture } from '@features/catalog/data/productFixtures';
import { GAPS, LICENSE_RESTRICTED_VERSIONS, VERSIONS } from '@features/catalog/data/versionFixtures';
import type { CatalogReadRepository, ProductHistoryRepository } from '@features/catalog/domain/CatalogRepositories';
import {
  toSalesState,
  type Page,
  type ProductDetail,
  type ProductListItem,
  type ProductQuery,
  type VersionDocument,
} from '@features/catalog/domain/catalogModels';
import { mockDelay } from '@shared/utils/mockDelay';

const SOURCE = '示範資料';

function toListItem(product: ProductFixture): ProductListItem {
  const current = VERSIONS.find(
    (version) => version.productId === product.id && version.versionLabel === product.currentVersionLabel,
  );
  return {
    id: product.id,
    productName: product.productName,
    productCode: product.productCode,
    companyName: product.company.name,
    categoryCode: product.category.code,
    currentVersionLabel: product.currentVersionLabel,
    status: toSalesState(product.status),
    effectiveFrom: current?.wordingEffectiveFrom ?? null,
    effectiveTo: current?.wordingEffectiveTo ?? null,
    sourceLabel: SOURCE,
  };
}

function matches(product: ProductFixture, query: ProductQuery): boolean {
  const keyword = query.keyword?.trim().toLowerCase();
  if (keyword) {
    const haystack = [product.productName, product.productCode ?? '', product.company.name].join(' ').toLowerCase();
    if (!haystack.includes(keyword)) return false;
  }
  if (query.categoryCode && product.category.code !== query.categoryCode) return false;
  if (query.companyName && product.company.name !== query.companyName) return false;
  if (query.status && query.status !== 'all' && toSalesState(product.status) !== query.status) return false;
  return true;
}

export class MockCatalogRepository implements CatalogReadRepository, ProductHistoryRepository {
  async searchProducts(query: ProductQuery, signal?: AbortSignal): Promise<Page<ProductListItem>> {
    await mockDelay(signal);
    const found = PRODUCTS.filter((product) => matches(product, query));
    return {
      items: found.slice(query.offset, query.offset + query.limit).map(toListItem),
      total: found.length,
      limit: query.limit,
      offset: query.offset,
    };
  }

  async listCompanies(signal?: AbortSignal) {
    await mockDelay(signal, 0);
    return COMPANIES;
  }

  async listCategories(signal?: AbortSignal) {
    await mockDelay(signal, 0);
    return CATEGORIES;
  }

  async getProduct(productId: string, signal?: AbortSignal): Promise<ProductDetail | null> {
    await mockDelay(signal);
    return PRODUCTS.find((product) => product.id === productId) ?? null;
  }

  async listVersions(productId: string, signal?: AbortSignal) {
    await mockDelay(signal, 0);
    return VERSIONS.filter((version) => version.productId === productId);
  }

  async listGaps(productId: string, signal?: AbortSignal) {
    await mockDelay(signal, 0);
    return GAPS.filter((gap) => gap.productId === productId);
  }

  async listDocuments(_productId: string, versionId: string, signal?: AbortSignal): Promise<VersionDocument[]> {
    await mockDelay(signal, 120);
    const version = VERSIONS.find((item) => item.productVersionId === versionId);
    if (!version) return [];
    const reviewed = version.reviewStatus === 'reviewed';
    const restricted = LICENSE_RESTRICTED_VERSIONS.has(versionId);
    const documents: VersionDocument[] = [
      {
        id: `doc-${versionId}`,
        title: `保單條款（${version.versionLabel}）`,
        documentType: 'policy_wording',
        pageCount: 24,
        reviewed,
        licenseRestricted: restricted,
        readable: true,
      },
    ];
    if (version.salesStatus === 'open') {
      documents.push({
        id: `doc-${versionId}-schedule`,
        title: '給付項目表',
        documentType: 'benefit_schedule',
        pageCount: null,
        reviewed: false,
        licenseRestricted: false,
        readable: false,
      });
    }
    return documents;
  }
}
