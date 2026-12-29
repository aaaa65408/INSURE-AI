export type DocumentStatus = "pending" | "processing" | "ready" | "failed" | "restricted";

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

export interface DocumentPage {
  readonly pageNumber: number;
  readonly extractedText: string | null;
  readonly extractionConfidence: number | null;
}
