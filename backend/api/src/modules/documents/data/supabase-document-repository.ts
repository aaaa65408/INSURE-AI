import type { SupabaseClient } from "@supabase/supabase-js";
import type { DocumentRepository, CreateDocumentInput } from "../application/ports/document-repository.js";
import type { DocumentMetadata, DocumentPage } from "../domain/document.js";

export class SupabaseDocumentRepository implements DocumentRepository {
  constructor(private readonly client: SupabaseClient) {}

  async getSourcePermission(sourceId: string): Promise<string | null> {
    const { data, error } = await this.client
      .from("data_sources")
      .select("permission_status")
      .eq("id", sourceId)
      .maybeSingle();
    if (error) throw new Error("SOURCE_LOOKUP_FAILED");
    return data?.permission_status ?? null;
  }

  async productVersionExists(productVersionId: string): Promise<boolean> {
    const { data, error } = await this.client
      .from("product_versions")
      .select("id")
      .eq("id", productVersionId)
      .maybeSingle();
    if (error) throw new Error("VERSION_LOOKUP_FAILED");
    return Boolean(data);
  }

  async createPendingDocument(input: CreateDocumentInput): Promise<DocumentMetadata> {
    const { data, error } = await this.client
      .from("product_documents")
      .insert({
        product_version_id: input.productVersionId,
        source_id: input.sourceId,
        document_title: input.documentTitle,
        document_type: input.documentType,
        mime_type: input.mimeType,
        file_size_bytes: input.fileSizeBytes,
        storage_bucket: "policy-documents",
        storage_path: input.storagePath,
        status: "pending"
      })
      .select("id,product_version_id,document_title,document_type,mime_type,file_size_bytes,status,page_count,created_at")
      .single();

    if (error || !data) throw new Error("DOCUMENT_CREATE_FAILED");
    return mapDocument(data);
  }

  async getDocument(documentId: string): Promise<DocumentMetadata | null> {
    const { data, error } = await this.client
      .from("product_documents")
      .select("id,product_version_id,document_title,document_type,mime_type,file_size_bytes,status,page_count,created_at")
      .eq("id", documentId)
      .maybeSingle();
    if (error) throw new Error("DOCUMENT_LOOKUP_FAILED");
    return data ? mapDocument(data) : null;
  }

  async markProcessing(documentId: string): Promise<void> {
    const { error } = await this.client
      .from("product_documents")
      .update({ status: "processing" })
      .eq("id", documentId)
      .eq("status", "pending");
    if (error) throw new Error("DOCUMENT_STATUS_UPDATE_FAILED");
  }

  async listPages(documentId: string, limit: number, offset: number): Promise<DocumentPage[]> {
    const { data, error } = await this.client
      .from("document_pages")
      .select("page_number,extracted_text,extraction_confidence")
      .eq("document_id", documentId)
      .order("page_number", { ascending: true })
      .range(offset, offset + limit - 1);
    if (error) throw new Error("DOCUMENT_PAGES_LOOKUP_FAILED");
    return (data ?? []).map((row) => ({
      pageNumber: row.page_number,
      extractedText: row.extracted_text,
      extractionConfidence: row.extraction_confidence
    }));
  }
}

function mapDocument(row: {
  id: string;
  product_version_id: string;
  document_title: string;
  document_type: string;
  mime_type: string | null;
  file_size_bytes: number | null;
  status: DocumentMetadata["status"];
  page_count: number | null;
  created_at: string;
}): DocumentMetadata {
  return {
    id: row.id,
    productVersionId: row.product_version_id,
    documentTitle: row.document_title,
    documentType: row.document_type,
    mimeType: row.mime_type,
    fileSizeBytes: row.file_size_bytes,
    status: row.status,
    pageCount: row.page_count,
    createdAt: row.created_at
  };
}
