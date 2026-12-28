import { Outlet, ScrollRestoration, useLocation } from 'react-router-dom';
import { AppErrorBoundary } from '@app/bootstrap/AppErrorBoundary';
import { BottomNav } from '@app/navigation/BottomNav';
import { useRouteHandle } from '@app/navigation/routeHandle';
import { Sidebar } from '@app/navigation/Sidebar';
import { TopBar } from '@app/navigation/TopBar';
import { CompareTray } from '@features/compare';
import { useMediaQuery, WIDE_QUERY } from '@shared/hooks/useMediaQuery';
import { useOnlineStatus } from '@shared/platform/useOnlineStatus';
import { OfflineBanner } from '@shared/ui/Content';
import '@app/navigation/shell.css';

/** Signed-in frame: sidebar (tablet/desktop) or bottom navigation (phone), top bar and page. */
export function AppShell() {
  const handle = useRouteHandle();
  const location = useLocation();
  const wide = useMediaQuery(WIDE_QUERY);
  const online = useOnlineStatus();

  return (
    <div className="shell">
      <a className="skip-link" href="#main">
        跳到主要內容
      </a>
      {wide && <Sidebar tray={<CompareTray placement="sidebar" />} />}
      <div className="shell__main">
        {!online && <OfflineBanner />}
        <TopBar handle={handle} />
        <main className="shell__content" id="main">
          <AppErrorBoundary scope="page" resetKey={location.pathname}>
            <Outlet />
          </AppErrorBoundary>
        </main>
      </div>
      {handle.rail && <aside className="shell__rail">{handle.rail}</aside>}
      {!wide && <CompareTray placement="floating" />}
      {!wide && <BottomNav active={handle.tab} />}
      <ScrollRestoration />
    </div>
  );
}
