import { CatalogService } from '@features/catalog/application/CatalogService';
import { HttpCatalogRepository } from '@features/catalog/data/HttpCatalogRepository';
import { MockCatalogRepository } from '@features/catalog/data/MockCatalogRepository';
import { isApiConfigured } from '@shared/config/env';

const repository = isApiConfigured ? new HttpCatalogRepository() : new MockCatalogRepository();

export const catalogService = new CatalogService(repository, repository);
export const isCatalogMock = !isApiConfigured;
