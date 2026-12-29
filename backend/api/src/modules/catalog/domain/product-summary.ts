export interface ProductSummary {
  readonly id: string;
  readonly companyName: string;
  readonly productName: string;
  readonly categoryCode: string;
  readonly currentVersionLabel: string | null;
}

export interface ProductSearchCriteria {
  readonly keyword?: string;
  readonly categoryCode?: string;
  readonly limit: number;
  readonly offset: number;
}
