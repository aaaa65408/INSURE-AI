import { describe, expect, it } from 'vitest';
import { validateUpload } from '../src/application/validate-upload';
import { findExactDuplicate } from '../src/application/detect-duplicate';
import { checkPublicationGate } from '../src/domain/publication-gate';
import type { DocumentMetadata } from '../src/domain/document-metadata';
import type { IngestionPage } from '../src/domain/ingestion-page';

describe('document ingestion quality gates', () => {
  it('rejects unsupported file extension', () => {
    expect(validateUpload({ filename: 'policy.exe', sizeBytes: 100 }).valid).toBe(false);
  });

  it('detects exact duplicates by SHA-256', () => {
    const hash = 'a'.repeat(64);
    expect(findExactDuplicate(hash, [{ documentId: 'doc-1', sha256: hash }])?.documentId).toBe('doc-1');
  });

  it('blocks publication if any page is not reviewed', () => {
    const metadata: DocumentMetadata = {
      companyName: '測試公司', productName: '測試商品', documentType: 'policy_wording',
      permissionStatus: 'redistribution_allowed',
    };
    const pages: IngestionPage[] = [{
      pageNumber: 1, extractedText: '保障內容', ocrConfidence: 0.99,
      criticalWordingFlags: [], reviewed: false,
    }];
    const result = checkPublicationGate({
      metadata, pages, reviewerApproved: true, sourcePermissionConfirmed: true,
    });
    expect(result.allowed).toBe(false);
    expect(result.reasons).toContain('unreviewed_pages');
  });
});
