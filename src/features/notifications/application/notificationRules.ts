import type { AppNotification } from '@features/notifications/domain/AppNotification';

export const unreadCount = (items: readonly AppNotification[]): number => items.filter((item) => !item.read).length;

export const markRead = (items: readonly AppNotification[], id: string): AppNotification[] =>
  items.map((item) => (item.id === id ? { ...item, read: true } : item));

export const markAllRead = (items: readonly AppNotification[]): AppNotification[] =>
  items.map((item) => (item.read ? item : { ...item, read: true }));
