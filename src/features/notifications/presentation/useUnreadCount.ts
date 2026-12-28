import { unreadCount } from '@features/notifications/application/notificationRules';
import { notificationStore } from '@features/notifications/data/notificationStore';
import { useStore } from '@shared/utils/createStore';

export function useUnreadCount(): number {
  return unreadCount(useStore(notificationStore));
}
