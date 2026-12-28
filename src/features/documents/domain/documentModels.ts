/** Aligned with backend/api documents module (DocumentMetadata, DocumentPage, upload schema). */
export type DocumentStatus = 'pending' | 'processing' | 'ready' | 'failed' | 'restricted';
export type DocumentType = 'policy_wording' | 'application_form' | 'benefit_schedule' | 'other';
/** The API does not return review state yet, so it can be unknown. */
export type ReviewState = 'reviewed' | 'pending_review' | 'rejected' | 'unknown';

export interface DocumentMetadata {
  readonly id: string;
  readonly productVersionId: string;
  readonly documentTitle: string;
  readonly documentType: string;
  readonly mimeType: string | null;
  readonly fileSizeBytes: number | null;
  readonly status: DocumentStatus;
  readonly pageCount: number | null;
  readonly createdAt: string;
}

export interface DocumentItem extends DocumentMetadata {
  readonly reviewState: ReviewState;
  /** Product and version text for display; null when the source does not provide it. */
  readonly productLabel: string | null;
}

export interface DocumentPage {
  readonly pageNumber: number;
  readonly extractedText: string | null;
  readonly extractionConfidence: number | null;
}

export interface UploadTarget {
  readonly productVersionId: string;
  readonly sourceId: string;
  readonly label: string;
}

export interface UploadInput {
  readonly productVersionId: string;
  readonly sourceId: string;
  readonly documentTitle: string;
  readonly documentType: DocumentType;
  readonly file: File;
}

export interface DocumentRepository {
  list(signal?: AbortSignal): Promise<DocumentItem[]>;
  get(documentId: string, signal?: AbortSignal): Promise<DocumentItem | null>;
  listPages(documentId: string, limit: number, offset: number, signal?: AbortSignal): Promise<DocumentPage[]>;
  /** Product versions and sources the user may upload to; empty when the source cannot list them. */
  listUploadTargets(signal?: AbortSignal): Promise<UploadTarget[]>;
  /** Upload session -> file transfer -> completion. Progress is 0..1. */
  upload(input: UploadInput, onProgress: (fraction: number) => void, signal?: AbortSignal): Promise<DocumentItem>;
  startOcr(documentId: string, idempotencyKey: string): Promise<void>;
}

export const MAX_UPLOAD_BYTES = 30 * 1024 * 1024;
export const PAGE_SIZE = 1;
