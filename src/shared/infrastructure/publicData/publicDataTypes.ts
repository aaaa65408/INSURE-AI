/** Format of `data/manifest.json` and of every data file, shared with `scripts/data`. */
export const SUPPORTED_SCHEMA_VERSION = 1;

export type RecordKind = 'official' | 'sample';

export interface ManifestFile {
  readonly path: string;
  readonly kind: string;
  readonly recordKind: RecordKind;
  readonly sha256: string;
  readonly bytes: number;
  readonly records: number;
}

export interface DataManifest {
  readonly schemaVersion: number;
  /** ISO timestamp of the last content change; later means newer. */
  readonly dataVersion: string;
  readonly files: readonly ManifestFile[];
}

export interface DataFile<T = unknown> {
  readonly kind: string;
  readonly recordKind: RecordKind;
  readonly updatedAt: string;
  readonly records: readonly T[];
  readonly gaps?: readonly unknown[];
}

export type DataOrigin = 'remote' | 'cache' | 'bundled';

export interface PublicDataSnapshot {
  readonly manifest: DataManifest;
  /** Where this copy came from: GitHub just now, the device cache, or the copy shipped inside the app. */
  readonly origin: DataOrigin;
  /** When GitHub was last asked successfully; null if never. */
  readonly checkedAt: number | null;
  readonly files: ReadonlyMap<string, DataFile>;
}

/** Device cache. Values are JSON-serialisable. */
export interface DataCache {
  get<T>(key: string): Promise<T | null>;
  set(key: string, value: unknown): Promise<void>;
  keys(): Promise<string[]>;
  delete(key: string): Promise<void>;
}
