import type { ActivityEntry } from '@shared/ports/activityLog';

export interface RecentItem extends ActivityEntry {
  readonly at: string;
}

export interface RecentsRepository {
  load(): RecentItem[];
  save(items: readonly RecentItem[]): void;
}

export const RECENT_LIMIT = 30;
