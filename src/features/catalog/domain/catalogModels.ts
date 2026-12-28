export type SalesState = 'active' | 'discontinued' | 'unknown';

export interface CompanyOption {
  readonly id: string;
  readonly name: string;
}

export interface CategoryOption {
  readonly id: string;
  readonly code: string;
  readonly name: string;
}

/** Row of a product search. Fields the source does not provide stay null / unknown. */
export interface ProductListItem {
  readonly id: string;
  readonly productName: string;
  readonly productCode: string | null;
  readonly companyName: string;
  readonly categoryCode: string;
  readonly currentVersionLabel: string | null;
  readonly status: SalesState;
  readonly effectiveFrom: string | null;
  readonly effectiveTo: string | null;
  readonly sourceLabel: string;
}

/** Mirrors the API's ProductDetail (GET /api/v1/catalog/products/:productId). */
export interface ProductDetail {
  readonly id: string;
  readonly productName: string;
  readonly productCode: string | null;
  readonly status: string;
  readonly firstMarketDate: string | null;
  readonly lastMarketDate: string | null;
  readonly company: { readonly id: string; readonly name: string };
  readonly category: { readonly id: string; readonly code: string; readonly name: string };
}

export interface ProductQuery {
  readonly keyword?: string;
  readonly categoryCode?: string;
  readonly companyName?: string;
  readonly status?: SalesState | 'all';
  readonly limit: number;
  readonly offset: number;
}

export interface Page<T> {
  readonly items: readonly T[];
  readonly total: number;
  readonly limit: number;
  readonly offset: number;
}

export type VersionDocumentType = 'policy_wording' | 'application_form' | 'benefit_schedule' | 'other';

export interface VersionDocument {
  readonly id: string;
  readonly title: string;
  readonly documentType: VersionDocumentType;
  readonly pageCount: number | null;
  readonly reviewed: boolean;
  readonly licenseRestricted: boolean;
  /** True when the clause reader can open this document. */
  readonly readable: boolean;
}

export function toSalesState(status: string): SalesState {
  if (status === 'active' || status === 'open') return 'active';
  if (status === 'discontinued' || status === 'closed' || status === 'withdrawn') return 'discontinued';
  return 'unknown';
}
