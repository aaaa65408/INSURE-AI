import { describe, expect, it } from 'vitest';
import { MemoryDataCache } from './dataCache';
import { PublicDataStore } from './PublicDataStore';
import type { DataManifest } from './publicDataTypes';

const REMOTE = 'https://example.test/data';
const BUNDLED = 'app://data';

const sha = async (text: string) =>
  [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('');

async function site(base: string, dataVersion: string, files: Record<string, string>) {
  const manifest: DataManifest = {
    schemaVersion: 1,
    dataVersion,
    files: await Promise.all(
      Object.entries(files).map(async ([path, text]) => ({ path, kind: 'products', recordKind: 'official' as const, sha256: await sha(text), bytes: text.length, records: 1 })),
    ),
  };
  return Object.fromEntries([[`${base}/manifest.json`, JSON.stringify(manifest)], ...Object.entries(files).map(([path, text]) => [`${base}/${path}`, text])]);
}

const file = (name: string) => JSON.stringify({ kind: 'products', recordKind: 'official', updatedAt: '2026-01-01', records: [{ id: name }] });

function setup(pages: Record<string, string>) {
  const state = { pages, calls: [] as string[], time: 1_000_000 };
  const cache = new MemoryDataCache();
  const create = () =>
    new PublicDataStore({
      remoteBase: REMOTE,
      bundledBase: BUNDLED,
      cache,
      now: () => state.time,
      maxAgeMs: 1000,
      fetchText: async (url) => {
        state.calls.push(url);
        if (!(url in state.pages)) throw new Error('HTTP_404');
        return state.pages[url];
      },
    });
  return { state, create };
}

describe('PublicDataStore', () => {
  it('works with no GitHub connection at all, using the copy inside the app', async () => {
    const { create } = setup(await site(BUNDLED, '2026-01-01', { 'products/a.json': file('a') }));
    const snapshot = await create().load();
    expect(snapshot.origin).toBe('bundled');
    expect(snapshot.checkedAt).toBeNull();
    expect(snapshot.files.get('products/a.json')?.records).toEqual([{ id: 'a' }]);
  });

  it('prefers newer data on GitHub and then serves it from the device cache without downloading again', async () => {
    const pages = { ...(await site(BUNDLED, '2026-01-01', { 'products/a.json': file('a') })), ...(await site(REMOTE, '2026-02-01', { 'products/a.json': file('a2') })) };
    const { state, create } = setup(pages);
    expect((await create().load()).origin).toBe('remote');

    state.calls.length = 0;
    const again = await create().load();
    expect(again.origin).toBe('cache');
    expect(again.files.get('products/a.json')?.records).toEqual([{ id: 'a2' }]);
    expect(state.calls).toEqual([]);
  });

  it('after the cache ages, downloads only the files whose hash changed', async () => {
    const bundled = await site(BUNDLED, '2026-01-01', { 'products/a.json': file('a') });
    const { state, create } = setup({ ...bundled, ...(await site(REMOTE, '2026-02-01', { 'products/a.json': file('a'), 'products/b.json': file('b') })) });
    await create().load();

    state.pages = { ...bundled, ...(await site(REMOTE, '2026-03-01', { 'products/a.json': file('a'), 'products/b.json': file('b-new') })) };
    state.time += 5000;
    state.calls.length = 0;
    const snapshot = await create().load();
    expect(snapshot.manifest.dataVersion).toBe('2026-03-01');
    expect(state.calls.filter((url) => !url.endsWith('manifest.json'))).toEqual([`${REMOTE}/products/b.json`]);
  });

  it('keeps the cached data when GitHub is unreachable later', async () => {
    const bundled = await site(BUNDLED, '2026-01-01', { 'products/a.json': file('a') });
    const { state, create } = setup({ ...bundled, ...(await site(REMOTE, '2026-02-01', { 'products/a.json': file('a2') })) });
    await create().load();
    state.pages = bundled;
    state.time += 5000;
    const snapshot = await create().load();
    expect(snapshot.origin).toBe('cache');
    expect(snapshot.manifest.dataVersion).toBe('2026-02-01');
  });

  it('ignores a download whose content does not match the manifest hash', async () => {
    const pages = { ...(await site(BUNDLED, '2026-01-01', { 'products/a.json': file('a') })), ...(await site(REMOTE, '2026-02-01', { 'products/a.json': file('a2') })) };
    pages[`${REMOTE}/products/a.json`] = file('tampered');
    const snapshot = await setup(pages).create().load();
    expect(snapshot.origin).toBe('bundled');
    expect(snapshot.files.get('products/a.json')?.records).toEqual([{ id: 'a' }]);
  });

  it('reports a clear error when no copy of the data can be read', async () => {
    await expect(setup({}).create().load()).rejects.toThrow('無法取得公開商品資料');
  });
});

describe('PublicDataStore shared load', () => {
  it('one screen cancelling its wait does not break the load for the next screen', async () => {
    const store = setup(await site(BUNDLED, '2026-01-01', { 'products/a.json': file('a') })).create();
    const first = new AbortController();
    const cancelled = store.load(first.signal);
    first.abort();
    await expect(cancelled).rejects.toMatchObject({ name: 'AbortError' });
    expect((await store.load(new AbortController().signal)).origin).toBe('bundled');
  });
});
