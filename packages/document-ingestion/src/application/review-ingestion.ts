import type { DocumentMetadata } from '../domain/document-metadata';
import type { IngestionPage } from '../domain/ingestion-page';
import { assessPageQuality } from '../domain/quality-check';
import { checkPublicationGate } from '../domain/publication-gate';

export function prepareReview(input: {
  metadata: DocumentMetadata;
  pages: IngestionPage[];
  reviewerApproved: boolean;
  sourcePermissionConfirmed: boolean;
}) {
  const pageFlags = input.pages.map((page) => ({
    pageNumber: page.pageNumber,
    flags: assessPageQuality(page),
  }));
  const publication = checkPublicationGate(input);
  return {
    pageFlags,
    publication,
    status: publication.allowed ? 'approved' as const : 'review_required' as const,
  };
}
