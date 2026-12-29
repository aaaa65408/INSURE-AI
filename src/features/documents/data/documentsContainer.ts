import { MockDocumentRepository } from '@features/documents/data/MockDocumentRepository';
import type { DocumentRepository } from '@features/documents/domain/documentModels';

/**
 * Phase 1: documents are a local trial only. No file leaves the device and nothing is synced,
 * because private storage with access control has not been built yet.
 */
export const documentRepository: DocumentRepository = new MockDocumentRepository();
