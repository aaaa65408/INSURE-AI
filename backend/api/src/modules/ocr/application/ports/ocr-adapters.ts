import type { NormalizedOcrPage } from "../../domain/ocr-result.js";

export interface PdfTextExtractor {
  extractPages(fileBytes: Uint8Array, maxPages: number): Promise<NormalizedOcrPage[]>;
}

export interface OcrProvider {
  readonly providerName: string;
  readonly providerVersion: string | null;
  recognizePages(
    fileBytes: Uint8Array,
    pageNumbers: readonly number[],
    maxPages: number
  ): Promise<NormalizedOcrPage[]>;
}

export interface DocumentFileReader {
  readPrivateDocument(documentId: string): Promise<Uint8Array>;
}

export interface OcrJobRepository {
  claimNextJob(workerId: string): Promise<OcrJob | null>;
  getDocumentForJob(documentId: string): Promise<{ id: string; pageCount: number | null } | null>;
  createRevision(input: CreateRevisionInput): Promise<string>;
  savePage(revisionId: string, page: NormalizedOcrPage, reviewStatus: string): Promise<void>;
  saveClauseCandidate(revisionId: string, documentId: string, candidate: import("../../domain/ocr-result.js").ClauseCandidate): Promise<void>;
  completeRevision(revisionId: string, averageConfidence: number | null, pageCount: number): Promise<void>;
  completeJob(jobId: string): Promise<void>;
  failJob(jobId: string, safeErrorCode: string, retryable: boolean): Promise<void>;
}

export interface OcrJob {
  readonly id: string;
  readonly documentId: string;
  readonly attempts: number;
}

export interface CreateRevisionInput {
  readonly documentId: string;
  readonly providerName: string;
  readonly providerVersion: string | null;
  readonly parserVersion: string;
  readonly pageCount: number | null;
}
