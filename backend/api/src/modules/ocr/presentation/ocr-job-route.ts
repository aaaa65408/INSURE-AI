import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { AppEnv } from "../../../shared/infrastructure/env.js";
import { authenticateRequest } from "../../../shared/presentation/authenticate-request.js";
import { createUserSupabaseClient } from "../../../shared/infrastructure/supabase-client.js";
import { AppError } from "../../../shared/domain/app-error.js";

const bodySchema = z.object({
  documentId: z.string().uuid(),
  idempotencyKey: z.string().min(16).max(100)
});

export async function registerOcrJobRoutes(app: FastifyInstance, env: AppEnv): Promise<void> {
  app.post("/api/v1/ocr/jobs", async (request) => {
    const body = bodySchema.parse(request.body);
    const identity = await authenticateRequest(request, env);
    const client = createUserSupabaseClient(env, identity.accessToken);

    const { data: roles, error: roleError } = await client
      .from("user_roles").select("role").eq("user_id", identity.userId);
    if (roleError) throw new AppError("ROLE_CHECK_FAILED", "無法確認帳號權限。", 403);
    if (!(roles ?? []).some((row) => row.role === "reviewer" || row.role === "admin")) {
      throw new AppError("FORBIDDEN", "只有審核人員可以啟動 OCR。", 403);
    }

    const { data: document, error: documentError } = await client
      .from("product_documents")
      .select("id,status,storage_path")
      .eq("id", body.documentId)
      .maybeSingle();
    if (documentError || !document?.storage_path) {
      throw new AppError("DOCUMENT_NOT_FOUND", "找不到可處理的文件。", 404);
    }
    if (!["pending", "failed"].includes(document.status)) {
      throw new AppError("DOCUMENT_NOT_READY", "文件目前狀態不允許重新處理。", 409);
    }

    const { data: job, error: jobError } = await client
      .from("ingestion_jobs")
      .insert({
        job_type: "document_ocr",
        status: "queued",
        idempotency_key: body.idempotencyKey,
        input_payload: { document_id: body.documentId },
        created_by: identity.userId
      })
      .select("id,status,created_at")
      .single();

    if (jobError || !job) {
      if (jobError?.code === "23505") {
        throw new AppError("DUPLICATE_JOB", "此工作請求已送出，請稍後查看工作狀態。", 409);
      }
      throw new AppError("OCR_JOB_CREATE_FAILED", "無法建立 OCR 工作。", 500);
    }
    return job;
  });
}
