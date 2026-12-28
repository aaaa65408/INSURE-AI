import type { FavoritesRepository, FavoritesState } from '@features/favorites/domain/Favorite';
import { readJson, writeJson } from '@shared/infrastructure/storage/localStore';
import { routes } from '@shared/navigation/routes';

const KEY = 'favorites';

/** Sample favorites shown on first launch (favorites have no backend yet). */
const SEED: FavoritesState = {
  folders: [],
  items: [
    {
      id: 'fav-seed-1',
      kind: 'product',
      refId: 'prd-anxin-med',
      title: '安心久久住院醫療',
      subtitle: '國泰和人壽',
      route: routes.product('prd-anxin-med'),
      folderId: null,
      createdAt: '2026-03-10T09:00:00.000Z',
    },
    {
      id: 'fav-seed-2',
      kind: 'comparison',
      refId: 'prd-changle-ltc,prd-kangjian-med',
      title: '長照險給付條件比較',
      subtitle: '長樂長期照顧險、康健終身醫療險',
      route: `${routes.compare}?products=prd-changle-ltc,prd-kangjian-med`,
      folderId: null,
      createdAt: '2026-03-08T09:00:00.000Z',
    },
    {
      id: 'fav-seed-3',
      kind: 'regulation',
      refId: 'insurance-act#64',
      title: '保險法第 64 條',
      subtitle: '據實說明義務',
      route: routes.regulation('insurance-act', '64'),
      folderId: null,
      createdAt: '2026-03-05T09:00:00.000Z',
    },
    {
      id: 'fav-seed-4',
      kind: 'product',
      refId: 'prd-lehuo-reimb',
      title: '樂活實支實付附約',
      subtitle: '富達康人壽',
      route: routes.product('prd-lehuo-reimb'),
      folderId: null,
      createdAt: '2026-03-01T09:00:00.000Z',
    },
  ],
};

export class LocalFavoritesRepository implements FavoritesRepository {
  load(): FavoritesState {
    return readJson<FavoritesState>(KEY, SEED);
  }

  save(state: FavoritesState): void {
    writeJson(KEY, state);
  }
}
