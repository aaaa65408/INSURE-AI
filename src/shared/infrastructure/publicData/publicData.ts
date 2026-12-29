import { env } from '@shared/config/env';
import { createDataCache } from '@shared/infrastructure/publicData/dataCache';
import { PublicDataStore } from '@shared/infrastructure/publicData/PublicDataStore';

const TIMEOUT_MS = 12_000;

async function fetchText(url: string, signal?: AbortSignal): Promise<string> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const response = await fetch(url, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout, cache: 'no-cache' });
  if (!response.ok) throw new Error(`HTTP_${response.status}`);
  return response.text();
}

// Always from the app's own root, whatever page is open.
const bundledBase = new URL(`${import.meta.env.BASE_URL}public-data`, window.location.origin).href;

/** The one store for the app. Reads public files only; nothing is ever sent. */
export const publicDataStore = new PublicDataStore({
  remoteBase: env.publicDataUrl,
  bundledBase,
  cache: createDataCache(),
  fetchText,
});
