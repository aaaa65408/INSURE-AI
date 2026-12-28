export type NotificationType = 'ocr_done' | 'ocr_failed' | 'review_result' | 'announcement';

export interface AppNotification {
  readonly id: string;
  readonly type: NotificationType;
  readonly title: string;
  readonly body: string;
  readonly createdAt: string;
  readonly read: boolean;
  /** In-app page to open; null for plain announcements. */
  readonly route: string | null;
}

export interface NotificationRepository {
  list(signal?: AbortSignal): Promise<AppNotification[]>;
  save(items: readonly AppNotification[]): void;
}
