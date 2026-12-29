export type SalesState = 'active' | 'discontinued' | 'unknown';

export interface CompanyOption {
  readonly id: string;
  readonly name: string;
  /** True for the fictional insurers that exist only to demonstrate the screens. */
  readonly sample: boolean;
}

export type Verification = 'official_source' | 'verified' | 'pending_review' | 'unverified' | 'sample';

/** Where a record came from and how far it has been checked. */
export interface RecordSource {
  readonly sample: boolean;
  readonly verification: Verification;
  readonly sourceUrl: string | null;
  readonly officialPdfUrl: string | null;
  readonly announcedDate: string | null;
  readonly effectiveDate: string | null;
  readonly lastUpdated: string | null;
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
  readonly sample: boolean;
}

/** One product from the public data files. */
export interface ProductDetail {
  readonly id: string;
  readonly productName: string;
  readonly productCode: string | null;
  readonly status: string;
  readonly firstMarketDate: string | null;
  readonly lastMarketDate: string | null;
  readonly company: { readonly id: string; readonly name: string };
  readonly category: { readonly id: string; readonly code: string; readonly name: string };
  readonly source: RecordSource;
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
  /** Link to the insurer's or regulator's own PDF, when one is on record. */
  readonly officialPdfUrl: string | null;
}

export function toSalesState(status: string): SalesState {
  if (status === 'active' || status === 'open') return 'active';
  if (status === 'discontinued' || status === 'closed' || status === 'withdrawn') return 'discontinued';
  return 'unknown';
}
