import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AppEnv } from "../../../shared/infrastructure/env.js";
import { createUserSupabaseClient } from "../../../shared/infrastructure/supabase-client.js";
import { authenticateRequest } from "../../../shared/presentation/authenticate-request.js";
import { AppError } from "../../../shared/domain/app-error.js";
import { GetCurrentUser } from "../application/get-current-user.js";
import { UpdateDisplayName } from "../application/update-display-name.js";
import { SupabaseAuthUserRepository } from "../data/supabase-auth-user-repository.js";

const updateProfileSchema = z.object({
  displayName: z.string().trim().min(1).max(80)
});

export async function registerAuthRoutes(
  app: FastifyInstance,
  env: AppEnv
): Promise<void> {
  app.get("/api/v1/auth/me", async (request) => {
    const identity = await authenticateRequest(request, env);
    const client = createUserSupabaseClient(env, identity.accessToken);
    const repository = new SupabaseAuthUserRepository(client);
    const useCase = new GetCurrentUser(repository);
    return useCase.execute(identity.userId, identity.email);
  });

  app.patch("/api/v1/auth/me", async (request) => {
    const identity = await authenticateRequest(request, env);
    const body = updateProfileSchema.parse(request.body);
    const client = createUserSupabaseClient(env, identity.accessToken);
    const repository = new SupabaseAuthUserRepository(client);
    const useCase = new UpdateDisplayName(repository);
    return useCase.execute(identity.userId, body.displayName);
  });

  app.get("/api/v1/admin/access-check", async (request) => {
    const identity = await authenticateRequest(request, env);
    const client = createUserSupabaseClient(env, identity.accessToken);
    const { data, error } = await client
      .from("user_roles")
      .select("role")
      .eq("user_id", identity.userId);

    if (error) throw new AppError("ROLE_CHECK_FAILED", "無法確認帳號權限。", 403);
    const isAdmin = (data ?? []).some((row) => row.role === "admin");
    if (!isAdmin) throw new AppError("FORBIDDEN", "此功能僅限管理員使用。", 403);
    return { allowed: true };
  });
}
