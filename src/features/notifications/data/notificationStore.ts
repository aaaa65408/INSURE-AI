import { LocalNotificationRepository } from '@features/notifications/data/LocalNotificationRepository';
import type { AppNotification } from '@features/notifications/domain/AppNotification';
import { createStore } from '@shared/utils/createStore';

export const notificationRepository = new LocalNotificationRepository();

export const notificationStore = createStore<readonly AppNotification[]>(notificationRepository.read(), (items) =>
  notificationRepository.save(items),
);
