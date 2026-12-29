export interface InsuranceCompanySummary {
  readonly id: string;
  readonly companyCode: string | null;
  readonly companyName: string;
  readonly companyType: string;
  readonly officialWebsite: string | null;
}

export interface InsuranceCategorySummary {
  readonly id: string;
  readonly categoryCode: string;
  readonly categoryName: string;
  readonly insuranceLine: string;
  readonly parentId: string | null;
}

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

export interface ProductVersionSummary {
  readonly id: string;
  readonly versionLabel: string;
  readonly approvalOrFilingNumber: string | null;
  readonly contractEffectiveFrom: string | null;
  readonly contractEffectiveTo: string | null;
  readonly salesFrom: string | null;
  readonly salesTo: string | null;
  readonly isCurrentlyOffered: boolean;
}
