import { AppError } from '@shared/errors/AppError';
import {
  SUPPORTED_SCHEMA_VERSION,
  type DataCache,
  type DataFile,
  type DataManifest,
  type DataOrigin,
  type PublicDataSnapshot,
} from '@shared/infrastructure/publicData/publicDataTypes';

export interface PublicDataStoreOptions {
  /** Folder on GitHub that holds `manifest.json`; empty turns the online check off. */
  remoteBase: string;
  /** Copy of the same folder shipped inside the app, used offline and on first launch. */
  bundledBase: string;
  cache: DataCache;
  fetchText(url: string, signal?: AbortSignal): Promise<string>;
  now?: () => number;
  /** How long a successful GitHub check stays good before asking again. */
  maxAgeMs?: number;
}

interface CachedManifest {
  manifest: DataManifest;
  checkedAt: number | null;
}

const MANIFEST_KEY = 'manifest';
const fileKey = (sha: string) => `file:${sha}`;
const SIX_HOURS = 6 * 60 * 60 * 1000;

function abortable<T>(work: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return work;
  return new Promise<T>((resolve, reject) => {
    const stop = () => reject(signal.reason ?? new DOMException('Aborted', 'AbortError'));
    if (signal.aborted) return stop();
    signal.addEventListener('abort', stop, { once: true });
    work.then(resolve, reject).finally(() => signal.removeEventListener('abort', stop));
  });
}

async function sha256Hex(text: string): Promise<string | null> {
  if (typeof crypto === 'undefined' || !crypto.subtle) return null;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Reads the public product data that lives in the GitHub repository.
 * Order: a recent device cache, then GitHub (only files whose hash changed are downloaded),
 * then the older device cache, then the copy shipped inside the app. No account or key is involved.
 */
export class PublicDataStore {
  private current: Promise<PublicDataSnapshot> | null = null;
  private readonly now: () => number;
  private readonly maxAgeMs: number;

  constructor(private readonly options: PublicDataStoreOptions) {
    this.now = options.now ?? Date.now;
    this.maxAgeMs = options.maxAgeMs ?? SIX_HOURS;
  }

  /**
   * One load per app session, shared by every screen; a failed load can be retried.
   * The caller's signal only stops that caller waiting, never the shared download.
   */
  load(signal?: AbortSignal): Promise<PublicDataSnapshot> {
    this.current ??= this.resolve(false).catch((error) => {
      this.current = null;
      throw error;
    });
    return abortable(this.current, signal);
  }

  /** Asks GitHub again even if the cache is recent. Keeps the old data when that fails. */
  refresh(): Promise<PublicDataSnapshot> {
    this.current = this.resolve(true).catch((error) => {
      this.current = null;
      throw error;
    });
    return this.current;
  }

  private async resolve(force: boolean, signal?: AbortSignal): Promise<PublicDataSnapshot> {
    const { cache, remoteBase, bundledBase } = this.options;
    const cached = await cache.get<CachedManifest>(MANIFEST_KEY);
    const fresh = cached?.checkedAt != null && this.now() - cached.checkedAt < this.maxAgeMs;

    if (cached && fresh && !force) {
      const files = await this.fromCache(cached.manifest);
      if (files) return { manifest: cached.manifest, origin: 'cache', checkedAt: cached.checkedAt, files };
    }

    const [remote, bundled] = await Promise.all([
      remoteBase ? this.fetchManifest(remoteBase, signal) : null,
      this.fetchManifest(bundledBase, signal),
    ]);
    const checkedAt = remote ? this.now() : (cached?.checkedAt ?? null);

    // GitHub wins only when it is at least as new as the copy inside the app.
    const attempts: { manifest: DataManifest; base: string; origin: DataOrigin }[] = [];
    if (remote && (!bundled || remote.dataVersion >= bundled.dataVersion)) attempts.push({ manifest: remote, base: remoteBase, origin: 'remote' });
    if (bundled) attempts.push({ manifest: bundled, base: bundledBase, origin: 'bundled' });

    for (const attempt of attempts) {
      if (cached && attempt.origin === 'bundled' && cached.manifest.dataVersion > attempt.manifest.dataVersion) break;
      const files = await this.download(attempt.manifest, attempt.base, signal);
      if (!files) continue;
      await cache.set(MANIFEST_KEY, { manifest: attempt.manifest, checkedAt } satisfies CachedManifest);
      void this.prune(attempt.manifest);
      return { manifest: attempt.manifest, origin: attempt.origin, checkedAt, files };
    }

    if (cached) {
      const files = await this.fromCache(cached.manifest);
      if (files) return { manifest: cached.manifest, origin: 'cache', checkedAt, files };
    }
    throw new AppError('NETWORK', '無法取得公開商品資料，請連上網路後再試一次。');
  }

  private async fetchManifest(base: string, signal?: AbortSignal): Promise<DataManifest | null> {
    try {
      const manifest = JSON.parse(await this.options.fetchText(`${base}/manifest.json`, signal)) as DataManifest;
      const usable = manifest.schemaVersion === SUPPORTED_SCHEMA_VERSION && Array.isArray(manifest.files) && typeof manifest.dataVersion === 'string';
      return usable ? manifest : null;
    } catch (error) {
      if (signal?.aborted) throw error;
      return null;
    }
  }

  private async fromCache(manifest: DataManifest): Promise<Map<string, DataFile> | null> {
    const files = new Map<string, DataFile>();
    for (const entry of manifest.files) {
      const file = await this.options.cache.get<DataFile>(fileKey(entry.sha256));
      if (!file) return null;
      files.set(entry.path, file);
    }
    return files;
  }

  /** Reuses cached files with the same hash and downloads the rest. Null when any file fails. */
  private async download(manifest: DataManifest, base: string, signal?: AbortSignal): Promise<Map<string, DataFile> | null> {
    try {
      const entries = await Promise.all(
        manifest.files.map(async (entry) => {
          const known = await this.options.cache.get<DataFile>(fileKey(entry.sha256));
          if (known) return [entry.path, known] as const;
          const text = await this.options.fetchText(`${base}/${entry.path}`, signal);
          const hash = await sha256Hex(text);
          if (hash && hash !== entry.sha256) throw new Error(`HASH_MISMATCH ${entry.path}`);
          const file = JSON.parse(text) as DataFile;
          if (!Array.isArray(file.records)) throw new Error(`BAD_FILE ${entry.path}`);
          await this.options.cache.set(fileKey(entry.sha256), file);
          return [entry.path, file] as const;
        }),
      );
      return new Map(entries);
    } catch (error) {
      if (signal?.aborted) throw error;
      return null;
    }
  }

  private async prune(manifest: DataManifest): Promise<void> {
    const keep = new Set(manifest.files.map((entry) => fileKey(entry.sha256)));
    for (const key of await this.options.cache.keys()) {
      if (key.startsWith('file:') && !keep.has(key)) await this.options.cache.delete(key);
    }
  }
}
