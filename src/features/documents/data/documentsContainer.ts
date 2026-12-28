import { HttpDocumentRepository } from '@features/documents/data/HttpDocumentRepository';
import { MockDocumentRepository } from '@features/documents/data/MockDocumentRepository';
import type { DocumentRepository } from '@features/documents/domain/documentModels';
import { isApiConfigured, isAuthConfigured } from '@shared/config/env';

/** The real adapter needs both the API and the storage provider. */
export const isDocumentsMock = !(isApiConfigured && isAuthConfigured);

export const documentRepository: DocumentRepository = isDocumentsMock ? new MockDocumentRepository() : new HttpDocumentRepository();
