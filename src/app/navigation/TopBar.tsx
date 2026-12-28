import { useNavigate } from 'react-router-dom';
import type { RouteHandle } from '@app/navigation/routeHandle';
import { useUnreadCount } from '@features/notifications';
import { routes } from '@shared/navigation/routes';
import { AppIcon } from '@shared/ui/AppIcon';
import { IconButton, IconLink } from '@shared/ui/Button';

/** Top bar: brand or back + title on the left, global search and the notification bell on the right. */
export function TopBar({ handle }: { handle: RouteHandle }) {
  const navigate = useNavigate();
  const unread = useUnreadCount();

  const goBack = () => {
    const index = (window.history.state as { idx?: number } | null)?.idx ?? 0;
    if (index > 0) navigate(-1);
    else navigate(handle.back ?? routes.home, { replace: true });
  };

  return (
    <header className="topbar" data-home={handle.home || undefined}>
      <div className="topbar__left">
        {handle.back && <IconButton className="topbar__back" icon="back" label="返回上一頁" onClick={goBack} />}
        {handle.home && (
          <span className="topbar__brand">
            <AppIcon size={36} />
            <span>INSURE AI</span>
          </span>
        )}
        <h1 className="topbar__title">{handle.title}</h1>
      </div>
      <div className="topbar__actions">
        <span className="topbar__search">
          <IconLink to={routes.search()} icon="search" label="全域搜尋" />
        </span>
        <span className="topbar__bell">
          <IconLink
            to={routes.notifications}
            icon="bell"
            label={unread > 0 ? `通知，${unread} 則未讀` : '通知'}
            variant="outlined"
            dot={unread > 0}
          />
        </span>
      </div>
    </header>
  );
}
