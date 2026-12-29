import type { DocumentMetadata, DocumentPage } from "../../domain/document.js";

export interface CreateDocumentInput {
  readonly productVersionId: string;
  readonly sourceId: string;
  readonly documentTitle: string;
  readonly documentType: string;
  readonly mimeType: string;
  readonly fileSizeBytes: number;
  readonly storagePath: string;
}

export interface DocumentRepository {
  getSourcePermission(sourceId: string): Promise<string | null>;
  productVersionExists(productVersionId: string): Promise<boolean>;
  createPendingDocument(input: CreateDocumentInput): Promise<DocumentMetadata>;
  getDocument(documentId: string): Promise<DocumentMetadata | null>;
  markProcessing(documentId: string): Promise<void>;
  listPages(documentId: string, limit: number, offset: number): Promise<DocumentPage[]>;
}
