import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AppEnv } from "../../../shared/infrastructure/env.js";
import { authenticateRequest } from "../../../shared/presentation/authenticate-request.js";
import { createUserSupabaseClient } from "../../../shared/infrastructure/supabase-client.js";
import { ReadCatalog } from "../application/read-catalog.js";
import { SupabaseCatalogReadRepository } from "../data/supabase-catalog-read-repository.js";
import { AppError } from "../../../shared/domain/app-error.js";

const idSchema = z.string().uuid();

export async function registerCatalogReadRoutes(
  app: FastifyInstance,
  env: AppEnv
): Promise<void> {
  app.get("/api/v1/catalog/companies", async (request) => {
    const identity = await authenticateRequest(request, env);
    const client = createUserSupabaseClient(env, identity.accessToken);
    return { items: await new ReadCatalog(new SupabaseCatalogReadRepository(client)).listCompanies() };
  });

  app.get("/api/v1/catalog/categories", async (request) => {
    const identity = await authenticateRequest(request, env);
    const client = createUserSupabaseClient(env, identity.accessToken);
    return { items: await new ReadCatalog(new SupabaseCatalogReadRepository(client)).listCategories() };
  });

  app.get("/api/v1/catalog/products/:productId", async (request) => {
    const params = z.object({ productId: idSchema }).parse(request.params);
    const identity = await authenticateRequest(request, env);
    const client = createUserSupabaseClient(env, identity.accessToken);
    const result = await new ReadCatalog(new SupabaseCatalogReadRepository(client)).getProduct(params.productId);
    if (!result) throw new AppError("PRODUCT_NOT_FOUND", "找不到此商品，或商品尚未核實。", 404);
    return result;
  });

  app.get("/api/v1/catalog/products/:productId/versions", async (request) => {
    const params = z.object({ productId: idSchema }).parse(request.params);
    const identity = await authenticateRequest(request, env);
    const client = createUserSupabaseClient(env, identity.accessToken);
    const versions = await new ReadCatalog(new SupabaseCatalogReadRepository(client)).listProductVersions(params.productId);
    return { items: versions };
  });
}
