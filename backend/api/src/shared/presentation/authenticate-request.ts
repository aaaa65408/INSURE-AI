import type { FastifyRequest } from "fastify";
import type { AppEnv } from "../infrastructure/env.js";
import { createUserSupabaseClient } from "../infrastructure/supabase-client.js";
import { AppError } from "../domain/app-error.js";

export async function authenticateRequest(
  request: FastifyRequest,
  env: AppEnv
): Promise<{ userId: string; email: string | null; accessToken: string }> {
  const authorization = request.headers.authorization;
  const match = authorization?.match(/^Bearer\s+(.+)$/i);
  if (!match?.[1]) {
    throw new AppError("UNAUTHORIZED", "請先登入再使用此功能。", 401);
  }

  const accessToken = match[1].trim();
  const supabase = createUserSupabaseClient(env, accessToken);
  const { data, error } = await supabase.auth.getUser(accessToken);

  if (error || !data.user) {
    throw new AppError("UNAUTHORIZED", "登入狀態已失效，請重新登入。", 401);
  }

  return {
    userId: data.user.id,
    email: data.user.email ?? null,
    accessToken
  };
}
