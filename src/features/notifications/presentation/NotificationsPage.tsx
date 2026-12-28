import { useNavigate } from 'react-router-dom';
import { markAllRead, markRead, unreadCount } from '@features/notifications/application/notificationRules';
import { notificationRepository, notificationStore } from '@features/notifications/data/notificationStore';
import type { NotificationType } from '@features/notifications/domain/AppNotification';
import { useAsync } from '@shared/hooks/useAsync';
import { Button } from '@shared/ui/Button';
import { MockDataNote } from '@shared/ui/Content';
import { Icon, type IconName } from '@shared/ui/Icon';
import { AsyncView, EmptyState } from '@shared/ui/States';
import { Tag, type Tone } from '@shared/ui/Tag';
import { useStore } from '@shared/utils/createStore';
import { formatRecentTime } from '@shared/utils/format';
import '@features/notifications/presentation/notifications.css';

const TYPE: Record<NotificationType, { label: string; icon: IconName; tone: Tone }> = {
  ocr_done: { label: 'OCR 完成', icon: 'check', tone: 'ok' },
  ocr_failed: { label: 'OCR 失敗', icon: 'alert', tone: 'bad' },
  review_result: { label: '審核結果', icon: 'shield', tone: 'brand' },
  announcement: { label: '系統公告', icon: 'info', tone: 'neutral' },
};

export function NotificationsPage() {
  const navigate = useNavigate();
  const items = useStore(notificationStore);
  // The store is the live copy; the request models the eventual network fetch.
  const request = useAsync(async (signal) => {
    const loaded = await notificationRepository.list(signal);
    notificationStore.set(loaded);
    return true;
  }, []);
  const unread = unreadCount(items);

  const open = (id: string, route: string | null) => {
    notificationStore.set((current) => markRead(current, id));
    if (route) navigate(route);
  };

  return (
    <div className="page">
      <div className="row row--between">
        <p className="muted small" role="status">
          {unread > 0 ? `${unread} 則未讀` : '沒有未讀通知'}
        </p>
        <Button variant="ghost" size="sm" disabled={unread === 0} onClick={() => notificationStore.set(markAllRead)}>
          全部標為已讀
        </Button>
      </div>
      <MockDataNote />
      <AsyncView
        state={request.state}
        onRetry={request.reload}
        loadingLabel="正在載入通知…"
        isEmpty={() => items.length === 0}
        empty={<EmptyState icon="bell" title="目前沒有通知" text="OCR 處理、文件審核結果與系統公告會顯示在這裡。" />}
      >
        {() => (
          <ul className="list" aria-label="通知清單">
            {items.map((item) => {
              const type = TYPE[item.type];
              return (
                <li key={item.id}>
                  <button type="button" className="list-row ntf" data-unread={!item.read || undefined} onClick={() => open(item.id, item.route)}>
                    <span className="list-row__icon">
                      <Icon name={type.icon} size={18} />
                    </span>
                    <span className="list-row__main">
                      <span className="row row--wrap">
                        <span className="list-row__title">{item.title}</span>
                        <Tag tone={type.tone}>{type.label}</Tag>
                        {!item.read && <span className="ntf__dot" aria-label="未讀" />}
                      </span>
                      <span className="list-row__sub">{item.body}</span>
                    </span>
                    <span className="list-row__meta">{formatRecentTime(item.createdAt)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </AsyncView>
    </div>
  );
}
