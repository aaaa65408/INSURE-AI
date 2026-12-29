import type { DataCache } from '@shared/infrastructure/publicData/publicDataTypes';

/** Used in tests and when the device has no IndexedDB: lasts for the session only. */
export class MemoryDataCache implements DataCache {
  private readonly items = new Map<string, unknown>();

  async get<T>(key: string): Promise<T | null> {
    return (this.items.get(key) as T | undefined) ?? null;
  }

  async set(key: string, value: unknown): Promise<void> {
    this.items.set(key, value);
  }

  async keys(): Promise<string[]> {
    return [...this.items.keys()];
  }

  async delete(key: string): Promise<void> {
    this.items.delete(key);
  }
}

const DB_NAME = 'insureai-public-data';
const STORE = 'files';

/** Public product data kept on the device so the app does not download it again on every launch. */
export class IndexedDbDataCache implements DataCache {
  private db: Promise<IDBDatabase> | null = null;

  private open(): Promise<IDBDatabase> {
    this.db ??= new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => request.result.createObjectStore(STORE);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return this.db;
  }

  private async run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
    const db = await this.open();
    return new Promise((resolve, reject) => {
      const request = action(db.transaction(STORE, mode).objectStore(STORE));
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async get<T>(key: string): Promise<T | null> {
    return ((await this.run('readonly', (store) => store.get(key))) as T | undefined) ?? null;
  }

  async set(key: string, value: unknown): Promise<void> {
    await this.run('readwrite', (store) => store.put(value, key));
  }

  async keys(): Promise<string[]> {
    return (await this.run('readonly', (store) => store.getAllKeys())).map(String);
  }

  async delete(key: string): Promise<void> {
    await this.run('readwrite', (store) => store.delete(key));
  }
}

/** A cache that never throws: a broken or missing device store must not stop the app. */
export function createDataCache(): DataCache {
  if (typeof indexedDB === 'undefined') return new MemoryDataCache();
  const real = new IndexedDbDataCache();
  const fallback = new MemoryDataCache();
  const safe = <T>(action: (cache: DataCache) => Promise<T>) => action(real).catch(() => action(fallback));
  return {
    get: (key) => safe((cache) => cache.get(key)),
    set: (key, value) => safe((cache) => cache.set(key, value)),
    keys: () => safe((cache) => cache.keys()),
    delete: (key) => safe((cache) => cache.delete(key)),
  };
}
