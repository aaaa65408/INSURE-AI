export type ProductStatus='active'|'discontinued'|'unknown';
export interface InsuranceProduct{readonly id:string;readonly companyId:string;readonly categoryId:string;readonly productName:string;readonly productCode:string|null;readonly status:ProductStatus}
export interface ProductSearchCriteria{readonly keyword?:string;readonly companyId?:string;readonly categoryId?:string;readonly includeDiscontinued:boolean}
