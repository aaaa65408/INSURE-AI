import type { AppNotification, NotificationRepository } from '@features/notifications/domain/AppNotification';
import { readJson, writeJson } from '@shared/infrastructure/storage/localStore';
import { routes } from '@shared/navigation/routes';
import { mockDelay } from '@shared/utils/mockDelay';

const KEY = 'notifications';
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString();

/** Sample notifications (there is no notification backend yet). */
const seed = (): AppNotification[] => [
  {
    id: 'ntf-1',
    type: 'ocr_done',
    title: 'OCR 處理完成',
    body: '「安心久久住院醫療 保單條款（v3.2）」已完成文字辨識，可逐頁檢視。',
    createdAt: hoursAgo(1),
    read: false,
    route: routes.document('doc-prd-anxin-med-v3.2'),
  },
  {
    id: 'ntf-2',
    type: 'ocr_failed',
    title: 'OCR 處理失敗',
    body: '「平安意外傷害險 給付項目表」辨識失敗，請重新上傳較清晰的檔案。',
    createdAt: hoursAgo(5),
    read: false,
    route: routes.document('doc-upload-failed'),
  },
  {
    id: 'ntf-3',
    type: 'review_result',
    title: '文件審核結果',
    body: '「守護一生重大傷病 保單條款（v2.0）」已通過審核並標示為已核實。',
    createdAt: hoursAgo(28),
    read: true,
    route: routes.document('doc-prd-shouhu-ci-v2.0'),
  },
  {
    id: 'ntf-4',
    type: 'announcement',
    title: '系統公告',
    body: '本週六 02:00–04:00 進行系統維護，期間可能暫時無法查詢。',
    createdAt: hoursAgo(72),
    read: true,
    route: null,
  },
];

export class LocalNotificationRepository implements NotificationRepository {
  async list(signal?: AbortSignal): Promise<AppNotification[]> {
    await mockDelay(signal);
    return this.read();
  }

  /** Synchronous read for the bell badge. */
  read(): AppNotification[] {
    const stored = readJson<AppNotification[] | null>(KEY, null);
    if (stored) return stored;
    const initial = seed();
    writeJson(KEY, initial);
    return initial;
  }

  save(items: readonly AppNotification[]): void {
    writeJson(KEY, items);
  }
}
