import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AskPolicyQuestion } from "../application/ask-policy-question.js";
import type { PolicyQaError } from "../domain/qa-errors.js";
import { authenticateRequest } from "../../../shared/presentation/authenticate-request.js";
import { createUserSupabaseClient } from "../../../shared/infrastructure/supabase-client.js";
import type { AppEnv } from "../../../shared/infrastructure/env.js";

const requestSchema = z.object({
  productId: z.string().uuid(),
  contractStartDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  policyVersionId: z.string().uuid().optional(),
  question: z.string().trim().min(1).max(2000)
}).strict();

export async function registerPolicyQaRoutes(
  app: FastifyInstance,
  env: AppEnv,
  askPolicyQuestion: AskPolicyQuestion
): Promise<void> {
  app.post("/api/v1/ai/policy-qa", async (request, reply) => {
    const identity = await authenticateRequest(request, env);
    const client = createUserSupabaseClient(env, identity.accessToken);
    const { data: roles, error: roleError } = await client
      .from("user_roles").select("role").eq("user_id", identity.userId);
    if (roleError || !(roles ?? []).some((row) => ["agent", "reviewer", "admin"].includes(row.role))) {
      return reply.code(403).send({ error: { code: "FORBIDDEN", message: "此功能僅提供已授權的保險從業帳號使用。" } });
    }
    const body = requestSchema.parse(request.body);
    try {
      return await askPolicyQuestion.execute(body);
    } catch (error) {
      const qaError = error as Partial<PolicyQaError>;
      if (qaError.code) {
        const status = qaError.code === "VERSION_NOT_FOUND" ? 404
          : qaError.code === "VERSION_AMBIGUOUS" ? 409
          : qaError.code === "PROVIDER_TIMEOUT" ? 504
          : 503;
        return reply.code(status).send({
          error: { code: qaError.code, message: qaError.message ?? "目前無法完成條款分析。" }
        });
      }
      throw error;
    }
  });
}
