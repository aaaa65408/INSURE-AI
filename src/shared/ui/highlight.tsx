import type { ReactNode } from 'react';

/** Wraps case-insensitive matches of `keyword` in <mark>. */
export function highlight(text: string, keyword: string): ReactNode {
  const needle = keyword.trim();
  if (!needle) return text;
  const lower = text.toLowerCase();
  const target = needle.toLowerCase();
  const parts: ReactNode[] = [];
  let cursor = 0;
  let index = lower.indexOf(target);
  while (index !== -1) {
    if (index > cursor) parts.push(text.slice(cursor, index));
    parts.push(<mark key={index}>{text.slice(index, index + needle.length)}</mark>);
    cursor = index + needle.length;
    index = lower.indexOf(target, cursor);
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
}

export function countMatches(text: string, keyword: string): number {
  const needle = keyword.trim().toLowerCase();
  if (!needle) return 0;
  return text.toLowerCase().split(needle).length - 1;
}
