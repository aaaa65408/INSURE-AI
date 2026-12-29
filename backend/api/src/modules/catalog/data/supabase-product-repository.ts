import type { SupabaseClient } from "@supabase/supabase-js";
import type { ProductRepository } from "../application/ports/product-repository.js";
import type { ProductSearchCriteria, ProductSummary } from "../domain/product-summary.js";

interface ProductRow {
  id: string;
  product_name: string;
  insurance_companies: { company_name: string } | null;
  insurance_categories: { category_code: string } | null;
}

export class SupabaseProductRepository implements ProductRepository {
  constructor(private readonly client: SupabaseClient) {}

  async search(criteria: ProductSearchCriteria): Promise<{
    items: ProductSummary[];
    total: number;
  }> {
    let query = this.client
      .from("insurance_products")
      .select(
        "id,product_name,insurance_companies(company_name),insurance_categories(category_code)",
        { count: "exact" }
      )
      .eq("is_verified", true)
      .order("product_name", { ascending: true })
      .range(criteria.offset, criteria.offset + criteria.limit - 1);

    if (criteria.keyword) {
      query = query.ilike("product_name", `%${escapeLike(criteria.keyword)}%`);
    }
    if (criteria.categoryCode) {
      const { data: category, error: categoryError } = await this.client
        .from("insurance_categories")
        .select("id")
        .eq("category_code", criteria.categoryCode)
        .maybeSingle();

      if (categoryError) throw new Error("CATEGORY_LOOKUP_FAILED");
      if (!category) return { items: [], total: 0 };
      query = query.eq("category_id", category.id);
    }

    const { data, error, count } = await query;
    if (error) throw new Error("PRODUCT_SEARCH_FAILED");

    const rows = (data ?? []) as unknown as ProductRow[];
    return {
      items: rows.map(mapProductRow),
      total: count ?? 0
    };
  }
}

function mapProductRow(row: ProductRow): ProductSummary {
  return {
    id: row.id,
    companyName: row.insurance_companies?.company_name ?? "未提供公司資料",
    productName: row.product_name,
    categoryCode: row.insurance_categories?.category_code ?? "UNKNOWN",
    currentVersionLabel: null
  };
}

function escapeLike(value: string): string {
  return value.replace(/[,%_()]/g, (character) => `\\${character}`);
}
