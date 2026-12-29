import type { FastifyInstance } from "fastify";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { AppEnv } from "../../../shared/infrastructure/env.js";
import { authenticateRequest } from "../../../shared/presentation/authenticate-request.js";
import { createUserSupabaseClient } from "../../../shared/infrastructure/supabase-client.js";
import { AppError } from "../../../shared/domain/app-error.js";
import { SupabaseDocumentRepository } from "../data/supabase-document-repository.js";
import { CreateUploadSession } from "../application/create-upload-session.js";

const uploadSchema = z.object({
  productVersionId: z.string().uuid(),
  sourceId: z.string().uuid(),
  documentTitle: z.string().trim().min(1).max(200),
  documentType: z.enum(["policy_wording", "application_form", "benefit_schedule", "other"]),
  mimeType: z.literal("application/pdf"),
  fileSizeBytes: z.number().int().positive().max(30 * 1024 * 1024)
});
const idParams = z.object({ documentId: z.string().uuid() });
const pageQuery = z.object({
  limit: z.coerce.number().int().min(1).max(50).default(20),
  offset: z.coerce.number().int().min(0).default(0)
});

async function requireStaff(request: Parameters<typeof authenticateRequest>[0], env: AppEnv) {
  const identity = await authenticateRequest(request, env);
  const client = createUserSupabaseClient(env, identity.accessToken);
  const { data, error } = await client.from("user_roles").select("role").eq("user_id", identity.userId);
  if (error) throw new AppError("ROLE_CHECK_FAILED", "無法確認帳號權限。", 403);
  const allowed = (data ?? []).some((item) => item.role === "reviewer" || item.role === "admin");
  if (!allowed) throw new AppError("FORBIDDEN", "此功能僅限審核人員使用。", 403);
  return { identity, client };
}

export async function registerDocumentRoutes(app: FastifyInstance, env: AppEnv): Promise<void> {
  app.post("/api/v1/documents/upload-sessions", async (request) => {
    const body = uploadSchema.parse(request.body);
    const { client } = await requireStaff(request, env);
    const repository = new SupabaseDocumentRepository(client);
    const storagePath = `source/${body.sourceId}/version/${body.productVersionId}/${randomUUID()}.pdf`;
    const document = await new CreateUploadSession(repository).execute(body, storagePath);

    const { data, error } = await client.storage
      .from("policy-documents")
      .createSignedUploadUrl(storagePath);
    if (error || !data) throw new AppError("UPLOAD_URL_FAILED", "無法建立上傳連結。", 502);

    return {
      document,
      upload: {
        bucket: "policy-documents",
        path: storagePath,
        token: data.token,
        expiresInSeconds: 7200
      }
    };
  });

  app.post("/api/v1/documents/:documentId/complete", async (request) => {
    const { documentId } = idParams.parse(request.params);
    const { client } = await requireStaff(request, env);
    const repository = new SupabaseDocumentRepository(client);
    const document = await repository.getDocument(documentId);
    if (!document) throw new AppError("DOCUMENT_NOT_FOUND", "找不到文件。", 404);

    const { data: row, error: listError } = await client.storage
      .from("policy-documents")
      .list(`source`, { limit: 100 });
    if (listError) throw new AppError("STORAGE_CHECK_FAILED", "無法確認文件上傳狀態。", 502);

    // A precise object check is performed using the server-generated path
    // stored in product_documents, not a client-supplied path.
    const { data: stored } = await client
      .from("product_documents")
      .select("storage_path")
      .eq("id", documentId)
      .single();
    if (!stored?.storage_path) throw new AppError("DOCUMENT_PATH_MISSING", "文件儲存路徑不存在。", 500);

    const pathParts = stored.storage_path.split("/");
    const folder = pathParts.slice(0, -1).join("/");
    const filename = pathParts[pathParts.length - 1];
    const { data: objects, error: objectError } = await client.storage
      .from("policy-documents")
      .list(folder, { search: filename, limit: 10 });
    if (objectError || !objects?.some((item) => item.name === filename)) {
      throw new AppError("UPLOAD_NOT_FOUND", "尚未確認到已上傳的檔案。", 409);
    }

    await repository.markProcessing(documentId);
    return { documentId, status: "processing" };
  });

  app.get("/api/v1/documents/:documentId", async (request) => {
    const { documentId } = idParams.parse(request.params);
    const { client } = await requireStaff(request, env);
    const document = await new SupabaseDocumentRepository(client).getDocument(documentId);
    if (!document) throw new AppError("DOCUMENT_NOT_FOUND", "找不到文件。", 404);
    return document;
  });

  app.post("/api/v1/documents/:documentId/download-url", async (request) => {
    const { documentId } = idParams.parse(request.params);
    const { client } = await requireStaff(request, env);
    const { data: row, error: lookupError } = await client
      .from("product_documents")
      .select("storage_path,status")
      .eq("id", documentId)
      .maybeSingle();
    if (lookupError || !row?.storage_path) throw new AppError("DOCUMENT_NOT_FOUND", "找不到文件。", 404);
    if (row.status === "restricted") throw new AppError("DOCUMENT_RESTRICTED", "此文件目前不可下載。", 403);

    const { data, error } = await client.storage
      .from("policy-documents")
      .createSignedUrl(row.storage_path, 60);
    if (error || !data) throw new AppError("DOWNLOAD_URL_FAILED", "無法建立下載連結。", 502);
    return { signedUrl: data.signedUrl, expiresInSeconds: 60 };
  });

  app.get("/api/v1/documents/:documentId/pages", async (request) => {
    const { documentId } = idParams.parse(request.params);
    const query = pageQuery.parse(request.query);
    const { client } = await requireStaff(request, env);
    const repository = new SupabaseDocumentRepository(client);
    const document = await repository.getDocument(documentId);
    if (!document) throw new AppError("DOCUMENT_NOT_FOUND", "找不到文件。", 404);
    if (document.status !== "ready") {
      throw new AppError("DOCUMENT_NOT_READY", "文件尚未完成辨識。", 409);
    }
    const items = await repository.listPages(documentId, query.limit, query.offset);
    return { items, page: { limit: query.limit, offset: query.offset } };
  });
}
