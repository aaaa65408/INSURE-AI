import type { CategoryOption, SalesState, Verification, VersionDocumentType } from '@features/catalog/domain/catalogModels';
import type { HistoricalReviewStatus, HistoryGapStatus, SalesStatus } from '@features/catalog/domain/historicalVersion';

/** Record shapes of the JSON files under `data/` (see data/README.md). */
interface Sourced {
  sourceUrl?: string | null;
  officialPdfUrl?: string | null;
  verification: Verification;
  lastUpdated?: string | null;
}

export interface CompanyRecord extends Sourced {
  id: string;
  name: string;
  sector: string;
}

export interface ProductRecord extends Sourced {
  id: string;
  companyId: string;
  productName: string;
  productCode: string | null;
  categoryCode: string;
  salesStatus: SalesState | string;
  firstMarketDate: string | null;
  lastMarketDate: string | null;
  currentVersionLabel: string | null;
  announcedDate?: string | null;
  effectiveDate?: string | null;
}

export interface VersionRecord extends Sourced {
  productId: string;
  productVersionId: string;
  versionLabel: string;
  salesStartDate: string | null;
  salesEndDate: string | null;
  wordingEffectiveFrom: string | null;
  wordingEffectiveTo: string | null;
  publicationDate: string | null;
  regulatoryReference: string | null;
  salesStatus: SalesStatus;
  reviewStatus: HistoricalReviewStatus;
}

export interface GapRecord {
  productId: string;
  productVersionId: string | null;
  fieldKey: string;
  status: HistoryGapStatus;
  searchNotes: string | null;
  lastCheckedAt: string | null;
}

export interface DocumentRecord extends Sourced {
  id: string;
  productId: string;
  productVersionId: string;
  title: string;
  documentType: VersionDocumentType;
  pageCount: number | null;
  reviewed: boolean;
  licenseRestricted: boolean;
  readable: boolean;
}

export interface CatalogDataset {
  companies: CompanyRecord[];
  categories: CategoryOption[];
  products: ProductRecord[];
  versions: VersionRecord[];
  gaps: GapRecord[];
  documents: DocumentRecord[];
}

interface RawFile {
  kind: string;
  records: readonly unknown[];
  gaps?: readonly unknown[];
}

/** Merges every downloaded file into one catalogue. Files of an unknown kind are ignored. */
export function buildDataset(files: Iterable<RawFile>): CatalogDataset {
  const dataset: CatalogDataset = { companies: [], categories: [], products: [], versions: [], gaps: [], documents: [] };
  for (const file of files) {
    if (file.kind === 'companies') dataset.companies.push(...(file.records as CompanyRecord[]));
    else if (file.kind === 'categories') dataset.categories.push(...(file.records as CategoryOption[]));
    else if (file.kind === 'products') dataset.products.push(...(file.records as ProductRecord[]));
    else if (file.kind === 'clauses') dataset.documents.push(...(file.records as DocumentRecord[]));
    else if (file.kind === 'historical-products') {
      dataset.versions.push(...(file.records as VersionRecord[]));
      dataset.gaps.push(...((file.gaps ?? []) as GapRecord[]));
    }
  }
  return dataset;
}
