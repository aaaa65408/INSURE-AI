import type {
  DocumentItem,
  DocumentMetadata,
  DocumentPage,
  DocumentRepository,
  UploadInput,
  UploadTarget,
} from '@features/documents/domain/documentModels';
import { AppError } from '@shared/errors/AppError';
import { apiRequest } from '@shared/infrastructure/http/apiClient';
import { readJson, writeJson } from '@shared/infrastructure/storage/localStore';
import { getSupabaseClient } from '@shared/infrastructure/supabase/supabaseClient';

const KNOWN_IDS = 'document-ids';
const path = (documentId: string, suffix = '') => `/api/v1/documents/${encodeURIComponent(documentId)}${suffix}`;
const toItem = (metadata: DocumentMetadata): DocumentItem => ({ ...metadata, reviewState: 'unknown', productLabel: null });

interface UploadSession {
  document: DocumentMetadata;
  upload: { bucket: string; path: string; token: string };
}

/**
 * Documents API adapter (upload session, completion, metadata, pages, OCR job).
 * The API has no list endpoint, so the list is the documents uploaded from this device.
 */
export class HttpDocumentRepository implements DocumentRepository {
  async list(signal?: AbortSignal): Promise<DocumentItem[]> {
    const ids = readJson<string[]>(KNOWN_IDS, []);
    const loaded = await Promise.all(ids.map((id) => this.get(id, signal)));
    return loaded.filter((document): document is DocumentItem => document !== null);
  }

  async get(documentId: string, signal?: AbortSignal): Promise<DocumentItem | null> {
    try {
      return toItem(await apiRequest<DocumentMetadata>(path(documentId), { signal }));
    } catch (error) {
      if (error instanceof AppError && error.code === 'NOT_FOUND') return null;
      throw error;
    }
  }

  async listPages(documentId: string, limit: number, offset: number, signal?: AbortSignal): Promise<DocumentPage[]> {
    const response = await apiRequest<{ items: DocumentPage[] }>(path(documentId, '/pages'), { query: { limit, offset }, signal });
    return response.items;
  }

  /** The API cannot list product versions and sources yet; the form asks for their IDs instead. */
  async listUploadTargets(): Promise<UploadTarget[]> {
    return [];
  }

  async upload(input: UploadInput, onProgress: (fraction: number) => void, signal?: AbortSignal): Promise<DocumentItem> {
    const session = await apiRequest<UploadSession>('/api/v1/documents/upload-sessions', {
      method: 'POST',
      signal,
      body: {
        productVersionId: input.productVersionId,
        sourceId: input.sourceId,
        documentTitle: input.documentTitle,
        documentType: input.documentType,
        mimeType: 'application/pdf',
        fileSizeBytes: input.file.size,
      },
    });
    onProgress(0.2);
    const { error } = await getSupabaseClient()
      .storage.from(session.upload.bucket)
      .uploadToSignedUrl(session.upload.path, session.upload.token, input.file, { contentType: 'application/pdf' });
    if (error) throw new AppError('NETWORK', '檔案上傳失敗，請再試一次。', { cause: error });
    onProgress(0.9);
    await apiRequest(path(session.document.id, '/complete'), { method: 'POST', signal });
    onProgress(1);
    writeJson(KNOWN_IDS, [session.document.id, ...readJson<string[]>(KNOWN_IDS, [])]);
    return toItem({ ...session.document, status: 'processing' });
  }

  async startOcr(documentId: string, idempotencyKey: string): Promise<void> {
    await apiRequest('/api/v1/ocr/jobs', { method: 'POST', body: { documentId, idempotencyKey } });
  }
}
