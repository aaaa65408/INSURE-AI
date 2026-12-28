const pad = (value: number) => String(value).padStart(2, '0');

/** 2024-03-01 -> 2024/03/01; missing dates stay explicit instead of being guessed. */
export function formatDate(iso: string | null | undefined, missing = '未知'): string {
  if (!iso) return missing;
  const [year, month, day] = iso.slice(0, 10).split('-');
  return year && month && day ? `${year}/${month}/${day}` : missing;
}

export function formatPeriod(from: string | null | undefined, to: string | null | undefined): string {
  if (!from && !to) return '未知';
  return `${formatDate(from)} – ${to ? formatDate(to) : '迄今'}`;
}

/** Time label used in recent lists: today -> 10:24, yesterday -> 昨天, older -> 3/12. */
export function formatRecentTime(iso: string, now: Date = new Date()): string {
  const date = new Date(iso);
  const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((startOfDay(now) - startOfDay(date)) / 86_400_000);
  if (days <= 0) return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
  if (days === 1) return '昨天';
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

export function formatFileSize(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined) return '未知';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function todayIso(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export function newId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}
