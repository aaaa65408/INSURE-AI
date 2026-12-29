import { CatalogService } from '@features/catalog/application/CatalogService';
import { buildDataset, type CatalogDataset } from '@features/catalog/data/catalogDataset';
import { PublicCatalogRepository } from '@features/catalog/data/PublicCatalogRepository';
import { publicDataStore } from '@shared/infrastructure/publicData/publicData';
import type { PublicDataSnapshot } from '@shared/infrastructure/publicData/publicDataTypes';

let built: { snapshot: PublicDataSnapshot; dataset: CatalogDataset } | null = null;

/** The catalogue is rebuilt only when the store hands back a different copy of the data. */
async function loadDataset(signal?: AbortSignal): Promise<CatalogDataset> {
  const snapshot = await publicDataStore.load(signal);
  if (built?.snapshot !== snapshot) built = { snapshot, dataset: buildDataset(snapshot.files.values()) };
  return built.dataset;
}

const repository = new PublicCatalogRepository(loadDataset);

export const catalogService = new CatalogService(repository, repository);
