import { LocalFavoritesRepository } from '@features/favorites/data/LocalFavoritesRepository';
import type { FavoritesState } from '@features/favorites/domain/Favorite';
import { createStore } from '@shared/utils/createStore';

const repository = new LocalFavoritesRepository();

/** Favorites kept on this device; every change is written through the repository. */
export const favoritesStore = createStore<FavoritesState>(repository.load(), (state) => repository.save(state));
