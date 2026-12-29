import { publicDataStore } from '@shared/infrastructure/publicData/publicData';
import type { DataOrigin, PublicDataSnapshot } from '@shared/infrastructure/publicData/publicDataTypes';

export interface DataStatus {
  origin: DataOrigin;
  dataVersion: string;
  checkedAt: number | null;
  officialCompanies: number;
  officialProducts: number;
  sampleProducts: number;
}

function toStatus(snapshot: PublicDataSnapshot): DataStatus {
  const count = (kind: string, recordKind: string) =>
    snapshot.manifest.files.filter((file) => file.kind === kind && file.recordKind === recordKind).reduce((sum, file) => sum + file.records, 0);
  return {
    origin: snapshot.origin,
    dataVersion: snapshot.manifest.dataVersion,
    checkedAt: snapshot.checkedAt,
    officialCompanies: count('companies', 'official'),
    officialProducts: count('products', 'official'),
    sampleProducts: count('products', 'sample'),
  };
}

export const loadDataStatus = (signal?: AbortSignal): Promise<DataStatus> => publicDataStore.load(signal).then(toStatus);

/** Asks GitHub for newer public data now. */
export const refreshDataStatus = (): Promise<DataStatus> => publicDataStore.refresh().then(toStatus);
