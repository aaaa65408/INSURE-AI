import type { InsuranceProduct,ProductSearchCriteria } from './InsuranceProduct';
export interface ProductRepository{search(criteria:ProductSearchCriteria,signal?:AbortSignal):Promise<InsuranceProduct[]>;findById(productId:string,signal?:AbortSignal):Promise<InsuranceProduct|null>}
