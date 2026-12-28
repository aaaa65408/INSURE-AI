import { RECENT_LIMIT, type RecentItem } from '@features/dashboard/domain/RecentItem';
import type { ActivityEntry } from '@shared/ports/activityLog';

/** Newest first; visiting the same item again moves it to the top instead of duplicating it. */
export function recordRecent(items: readonly RecentItem[], entry: ActivityEntry, at: string): RecentItem[] {
  const rest = items.filter((item) => !(item.kind === entry.kind && item.refId === entry.refId));
  return [{ ...entry, at }, ...rest].slice(0, RECENT_LIMIT);
}

export function greetingFor(hour: number): string {
  if (hour >= 5 && hour < 11) return '早安';
  if (hour >= 11 && hour < 18) return '午安';
  return '晚安';
}
