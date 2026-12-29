import type { SupabaseClient } from "@supabase/supabase-js";
import type { CatalogReadRepository } from "../application/ports/catalog-read-repository.js";
import type {
  InsuranceCompanySummary,
  InsuranceCategorySummary,
  ProductDetail,
  ProductVersionSummary
} from "../domain/catalog-records.js";

export class SupabaseCatalogReadRepository implements CatalogReadRepository {
  constructor(private readonly client: SupabaseClient) {}

  async listCompanies(): Promise<InsuranceCompanySummary[]> {
    const { data, error } = await this.client
      .from("insurance_companies")
      .select("id,company_code,company_name,company_type,official_website")
      .eq("is_active", true)
      .order("company_name", { ascending: true });
    if (error) throw new Error("COMPANY_LIST_FAILED");
    return (data ?? []).map((row) => ({
      id: row.id,
      companyCode: row.company_code,
      companyName: row.company_name,
      companyType: row.company_type,
      officialWebsite: row.official_website
    }));
  }

  async listCategories(): Promise<InsuranceCategorySummary[]> {
    const { data, error } = await this.client
      .from("insurance_categories")
      .select("id,category_code,category_name,insurance_line,parent_id")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error) throw new Error("CATEGORY_LIST_FAILED");
    return (data ?? []).map((row) => ({
      id: row.id,
      categoryCode: row.category_code,
      categoryName: row.category_name,
      insuranceLine: row.insurance_line,
      parentId: row.parent_id
    }));
  }

  async getVerifiedProduct(productId: string): Promise<ProductDetail | null> {
    const { data, error } = await this.client
      .from("insurance_products")
      .select("id,product_name,product_code,status,first_market_date,last_market_date,company_id,category_id,insurance_companies(id,company_name),insurance_categories(id,category_code,category_name)")
      .eq("id", productId)
      .eq("is_verified", true)
      .maybeSingle();

    if (error) throw new Error("PRODUCT_DETAIL_FAILED");
    if (!data) return null;

    const company = data.insurance_companies as unknown as { id: string; company_name: string } | null;
    const category = data.insurance_categories as unknown as { id: string; category_code: string; category_name: string } | null;
    if (!company || !category) throw new Error("PRODUCT_RELATION_MISSING");

    return {
      id: data.id,
      productName: data.product_name,
      productCode: data.product_code,
      status: data.status,
      firstMarketDate: data.first_market_date,
      lastMarketDate: data.last_market_date,
      company: { id: company.id, name: company.company_name },
      category: { id: category.id, code: category.category_code, name: category.category_name }
    };
  }

  async listVerifiedProductVersions(productId: string): Promise<ProductVersionSummary[]> {
    const product = await this.client
      .from("insurance_products")
      .select("id")
      .eq("id", productId)
      .eq("is_verified", true)
      .maybeSingle();
    if (product.error) throw new Error("PRODUCT_LOOKUP_FAILED");
    if (!product.data) return [];

    const { data, error } = await this.client
      .from("product_versions")
      .select("id,version_label,approval_or_filing_number,contract_effective_from,contract_effective_to,sales_from,sales_to,is_currently_offered")
      .eq("product_id", productId)
      .eq("is_verified", true)
      .order("contract_effective_from", { ascending: false, nullsFirst: false });

    if (error) throw new Error("PRODUCT_VERSION_LIST_FAILED");
    return (data ?? []).map((row) => ({
      id: row.id,
      versionLabel: row.version_label,
      approvalOrFilingNumber: row.approval_or_filing_number,
      contractEffectiveFrom: row.contract_effective_from,
      contractEffectiveTo: row.contract_effective_to,
      salesFrom: row.sales_from,
      salesTo: row.sales_to,
      isCurrentlyOffered: row.is_currently_offered
    }));
  }
}
