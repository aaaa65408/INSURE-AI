import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { isActive, SIDEBAR_MAIN, SIDEBAR_MORE, type NavItem } from '@app/navigation/navItems';
import { routes } from '@shared/navigation/routes';
import { useSession, userInitial } from '@shared/session/session';
import { AppIcon } from '@shared/ui/AppIcon';

/** Side navigation for tablet and desktop. `tray` is the compare basket docked above the account. */
export function Sidebar({ tray }: { tray?: ReactNode }) {
  const { pathname } = useLocation();
  const { user } = useSession();

  const link = (item: NavItem) => (
    <li key={item.label}>
      <Link className="sidebar__link" to={item.to} aria-current={isActive(item, pathname) ? 'page' : undefined}>
        {item.label}
      </Link>
    </li>
  );

  return (
    <aside className="sidebar">
      <Link className="sidebar__brand" to={routes.home}>
        <AppIcon size={36} />
        <span>INSURE AI</span>
      </Link>
      <nav aria-label="主要導覽">
        <ul className="sidebar__group">{SIDEBAR_MAIN.map(link)}</ul>
        <hr className="sidebar__rule" />
        <ul className="sidebar__group">{SIDEBAR_MORE.map(link)}</ul>
      </nav>
      <div className="sidebar__foot">
        {tray}
        <div className="sidebar__account">
          <Link className="sidebar__link" to={routes.settings} aria-current={pathname === routes.settings ? 'page' : undefined}>
            個人設定
          </Link>
          <Link className="sidebar__user" to={routes.settings} aria-label={`目前帳號：${user?.displayName ?? user?.email ?? '未命名'}`}>
            <span className="sidebar__avatar" aria-hidden="true">
              {userInitial(user)}
            </span>
            <span className="truncate">{user?.displayName || user?.email || '未設定名稱'}</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
