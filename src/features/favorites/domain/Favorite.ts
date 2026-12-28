import type { BookmarkKind } from '@shared/ports/bookmarks';

export interface Favorite {
  readonly id: string;
  readonly kind: BookmarkKind;
  readonly refId: string;
  readonly title: string;
  readonly subtitle?: string;
  readonly route: string;
  readonly folderId: string | null;
  readonly createdAt: string;
}

export interface FavoriteFolder {
  readonly id: string;
  readonly name: string;
}

export interface FavoritesState {
  readonly items: readonly Favorite[];
  readonly folders: readonly FavoriteFolder[];
}

export interface FavoritesRepository {
  load(): FavoritesState;
  save(state: FavoritesState): void;
}

export const FOLDER_NAME_MAX = 20;
