import type { FastifyInstance } from "fastify";
import { SearchProducts } from "../application/search-products.js";
import { productQuerySchema } from "./product-query.js";
import type { AppEnv } from "../../../shared/infrastructure/env.js";
import { authenticateRequest } from "../../../shared/presentation/authenticate-request.js";
import { createUserSupabaseClient } from "../../../shared/infrastructure/supabase-client.js";
import { SupabaseProductRepository } from "../data/supabase-product-repository.js";

export async function registerCatalogRoutes(
  app: FastifyInstance,
  env: AppEnv
): Promise<void> {
  app.get("/api/v1/catalog/products", async (request) => {
    const query = productQuerySchema.parse(request.query);
    const { accessToken } = await authenticateRequest(request, env);
    const client = createUserSupabaseClient(env, accessToken);
    const repository = new SupabaseProductRepository(client);
    const searchProducts = new SearchProducts(repository);
    const result = await searchProducts.execute(query);

    return {
      items: result.items,
      page: {
        limit: query.limit,
        offset: query.offset,
        total: result.total
      }
    };
  });
}
