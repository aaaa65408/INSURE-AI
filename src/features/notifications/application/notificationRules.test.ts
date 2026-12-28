import { describe, expect, it } from 'vitest';
import { markAllRead, markRead, unreadCount } from './notificationRules';
import type { AppNotification } from '../domain/AppNotification';

const make = (id: string, read: boolean): AppNotification => ({
  id,
  type: 'announcement',
  title: id,
  body: '',
  createdAt: '2026-03-01T00:00:00Z',
  read,
  route: null,
});

describe('notifications', () => {
  const items = [make('a', false), make('b', false), make('c', true)];

  it('counts unread items for the bell dot', () => {
    expect(unreadCount(items)).toBe(2);
  });

  it('marks one or all as read', () => {
    expect(unreadCount(markRead(items, 'a'))).toBe(1);
    expect(unreadCount(markAllRead(items))).toBe(0);
  });
});
