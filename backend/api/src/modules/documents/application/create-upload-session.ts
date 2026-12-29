import type { DocumentRepository } from "./ports/document-repository.js";
import type { DocumentMetadata } from "../domain/document.js";

export interface CreateUploadSessionInput {
  readonly productVersionId: string;
  readonly sourceId: string;
  readonly documentTitle: string;
  readonly documentType: string;
  readonly mimeType: string;
  readonly fileSizeBytes: number;
}

export class CreateUploadSession {
  constructor(private readonly repository: DocumentRepository) {}

  async execute(input: CreateUploadSessionInput, storagePath: string): Promise<DocumentMetadata> {
    const [permission, versionExists] = await Promise.all([
      this.repository.getSourcePermission(input.sourceId),
      this.repository.productVersionExists(input.productVersionId)
    ]);

    if (!versionExists) throw new Error("PRODUCT_VERSION_NOT_FOUND");
    if (permission !== "redistribution_allowed") throw new Error("SOURCE_RIGHTS_NOT_ALLOWED");

    return this.repository.createPendingDocument({ ...input, storagePath });
  }
}
