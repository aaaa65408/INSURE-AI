import { describe, expect, it } from 'vitest';
import { createFolder, deleteFolder, filterFavorites, isBookmarked, moveToFolder, toggleFavorite } from './favoritesReducer';
import type { FavoritesState } from '../domain/Favorite';

const empty: FavoritesState = { items: [], folders: [] };
const clause = { kind: 'clause', refId: 'c1', title: '等待期間條款', route: '/clauses/d1?clause=c1' } as const;
const product = { kind: 'product', refId: 'p1', title: '安心久久住院醫療', route: '/catalog/p1' } as const;

describe('favorites', () => {
  it('adds on first toggle and removes on the second', () => {
    const added = toggleFavorite(empty, clause, 'f1', '2026-01-01T00:00:00Z');
    expect(isBookmarked(added, 'clause', 'c1')).toBe(true);
    expect(toggleFavorite(added, clause, 'f2', '2026-01-02T00:00:00Z').items).toHaveLength(0);
  });

  it('treats the same id under another type as a different favorite', () => {
    const added = toggleFavorite(empty, clause, 'f1', 'now');
    expect(isBookmarked(added, 'product', 'c1')).toBe(false);
  });

  it('filters by type, folder and keyword', () => {
    let state = toggleFavorite(toggleFavorite(empty, clause, 'f1', 'now'), product, 'f2', 'now');
    const folder = createFolder(state, '客戶陳先生', 'fd1');
    if (!folder.ok) throw new Error('folder should be created');
    state = moveToFolder(folder.state, 'f2', 'fd1');
    expect(filterFavorites(state, { kind: 'clause', folderId: 'all', keyword: '' }).map((item) => item.id)).toEqual(['f1']);
    expect(filterFavorites(state, { kind: 'all', folderId: 'fd1', keyword: '' }).map((item) => item.id)).toEqual(['f2']);
    expect(filterFavorites(state, { kind: 'all', folderId: 'none', keyword: '' }).map((item) => item.id)).toEqual(['f1']);
    expect(filterFavorites(state, { kind: 'all', folderId: 'all', keyword: '住院' }).map((item) => item.id)).toEqual(['f2']);
  });

  it('rejects blank and duplicate folder names', () => {
    expect(createFolder(empty, '   ', 'x').ok).toBe(false);
    const first = createFolder(empty, '常用', 'a');
    expect(first.ok && createFolder(first.state, '常用', 'b').ok).toBe(false);
  });

  it('keeps favorites when their folder is deleted', () => {
    const folder = createFolder(toggleFavorite(empty, product, 'f1', 'now'), '常用', 'fd1');
    if (!folder.ok) throw new Error('folder should be created');
    const after = deleteFolder(moveToFolder(folder.state, 'f1', 'fd1'), 'fd1');
    expect(after.items).toHaveLength(1);
    expect(after.items[0].folderId).toBeNull();
  });
});
