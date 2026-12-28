import { LocalRecentsRepository } from '@features/dashboard/data/LocalRecentsRepository';
import type { RecentItem } from '@features/dashboard/domain/RecentItem';
import { createStore } from '@shared/utils/createStore';

const repository = new LocalRecentsRepository();

export const recentsStore = createStore<readonly RecentItem[]>(repository.load(), (items) => repository.save(items));
