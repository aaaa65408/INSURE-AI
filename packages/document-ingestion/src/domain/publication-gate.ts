import type { DocumentMetadata } from './document-metadata';
import type { IngestionPage } from './ingestion-page';

export type PublicationCheck = { allowed: boolean; reasons: string[] };

export function checkPublicationGate(input: {
  metadata: DocumentMetadata;
  pages: IngestionPage[];
  reviewerApproved: boolean;
  sourcePermissionConfirmed: boolean;
}): PublicationCheck {
  const reasons: string[] = [];
  if (!input.metadata.companyName) reasons.push('missing_company');
  if (!input.metadata.productName) reasons.push('missing_product');
  if (!input.metadata.documentType) reasons.push('missing_document_type');
  if (input.pages.length === 0) reasons.push('missing_pages');
  if (input.pages.some((page) => !page.reviewed)) reasons.push('unreviewed_pages');
  if (!input.reviewerApproved) reasons.push('reviewer_approval_required');
  if (!input.sourcePermissionConfirmed) reasons.push('source_permission_not_confirmed');
  if (input.metadata.permissionStatus === 'prohibited') reasons.push('source_use_prohibited');
  return { allowed: reasons.length === 0, reasons };
}
