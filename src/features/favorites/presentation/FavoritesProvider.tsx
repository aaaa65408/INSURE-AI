import { useMemo, type ReactNode } from 'react';
import { isBookmarked, toggleFavorite } from '@features/favorites/application/favoritesReducer';
import { favoritesStore } from '@features/favorites/data/favoritesStore';
import { BookmarkContext, type BookmarkPort } from '@shared/ports/bookmarks';
import { useStore } from '@shared/utils/createStore';
import { newId } from '@shared/utils/format';

/** Makes the star button work everywhere without features importing this one. */
export function FavoritesProvider({ children }: { children: ReactNode }) {
  const state = useStore(favoritesStore);
  const port = useMemo<BookmarkPort>(
    () => ({
      isBookmarked: (kind, refId) => isBookmarked(state, kind, refId),
      toggle: (target) => {
        favoritesStore.set((current) => toggleFavorite(current, target, newId('fav'), new Date().toISOString()));
        return isBookmarked(favoritesStore.get(), target.kind, target.refId);
      },
    }),
    [state],
  );
  return <BookmarkContext.Provider value={port}>{children}</BookmarkContext.Provider>;
}
