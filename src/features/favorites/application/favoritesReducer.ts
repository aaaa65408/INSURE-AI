import { FOLDER_NAME_MAX, type Favorite, type FavoritesState } from '@features/favorites/domain/Favorite';
import type { BookmarkKind, BookmarkTarget } from '@shared/ports/bookmarks';

export const isBookmarked = (state: FavoritesState, kind: BookmarkKind, refId: string): boolean =>
  state.items.some((item) => item.kind === kind && item.refId === refId);

/** Adds the target, or removes it when it is already a favorite. */
export function toggleFavorite(state: FavoritesState, target: BookmarkTarget, id: string, now: string): FavoritesState {
  if (isBookmarked(state, target.kind, target.refId)) {
    return { ...state, items: state.items.filter((item) => !(item.kind === target.kind && item.refId === target.refId)) };
  }
  const favorite: Favorite = { ...target, id, folderId: null, createdAt: now };
  return { ...state, items: [favorite, ...state.items] };
}

export const removeFavorite = (state: FavoritesState, id: string): FavoritesState => ({
  ...state,
  items: state.items.filter((item) => item.id !== id),
});

export type FolderResult = { ok: true; state: FavoritesState } | { ok: false; reason: string };

export function createFolder(state: FavoritesState, name: string, id: string): FolderResult {
  const trimmed = name.trim();
  if (!trimmed) return { ok: false, reason: '請輸入資料夾名稱。' };
  if (trimmed.length > FOLDER_NAME_MAX) return { ok: false, reason: `資料夾名稱最多 ${FOLDER_NAME_MAX} 個字。` };
  if (state.folders.some((folder) => folder.name === trimmed)) return { ok: false, reason: '已有相同名稱的資料夾。' };
  return { ok: true, state: { ...state, folders: [...state.folders, { id, name: trimmed }] } };
}

/** Deleting a folder keeps its favorites and moves them back to 未分類. */
export const deleteFolder = (state: FavoritesState, folderId: string): FavoritesState => ({
  folders: state.folders.filter((folder) => folder.id !== folderId),
  items: state.items.map((item) => (item.folderId === folderId ? { ...item, folderId: null } : item)),
});

export const moveToFolder = (state: FavoritesState, id: string, folderId: string | null): FavoritesState => ({
  ...state,
  items: state.items.map((item) => (item.id === id ? { ...item, folderId } : item)),
});

export interface FavoriteFilter {
  kind: BookmarkKind | 'all';
  folderId: string | 'all' | 'none';
  keyword: string;
}

export function filterFavorites(state: FavoritesState, filter: FavoriteFilter): Favorite[] {
  const keyword = filter.keyword.trim().toLowerCase();
  return state.items.filter((item) => {
    if (filter.kind !== 'all' && item.kind !== filter.kind) return false;
    if (filter.folderId === 'none' && item.folderId !== null) return false;
    if (filter.folderId !== 'all' && filter.folderId !== 'none' && item.folderId !== filter.folderId) return false;
    return !keyword || `${item.title} ${item.subtitle ?? ''}`.toLowerCase().includes(keyword);
  });
}
