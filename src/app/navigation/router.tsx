import { createBrowserRouter, type RouteObject } from 'react-router-dom';
import { AppShell } from '@app/navigation/AppShell';
import { HomeRail } from '@app/navigation/HomeRail';
import { NotFoundPage } from '@app/navigation/NotFoundPage';
import type { RouteHandle } from '@app/navigation/routeHandle';
import { AssistantPage } from '@features/assistant';
import { RequireSession, SignInPage } from '@features/auth';
import { CatalogPage, ProductDetailPage } from '@features/catalog';
import { ClaimsInProgress, ClaimsListPage, ClaimWizardPage, NewClaimPage } from '@features/claims';
import { ClauseReaderPage } from '@features/clauses';
import { ComparePage } from '@features/compare';
import { DashboardPage, RecentPage } from '@features/dashboard';
import { DocumentDetailPage, DocumentsPage } from '@features/documents';
import { FavoritesPage, FavoritesPreview } from '@features/favorites';
import { MedicalPage } from '@features/medical';
import { MorePage } from '@features/more';
import { NotificationsPage } from '@features/notifications';
import { RegulationDetailPage, RegulationsPage } from '@features/regulations';
import { SearchPage } from '@features/search';
import { SettingsPage } from '@features/settings';
import { routes } from '@shared/navigation/routes';

const handle = (value: RouteHandle): RouteHandle => value;

/** Every page inside the shell requires a session; each route tells the shell its title and tab. */
const shellRoutes: RouteObject[] = [
  {
    path: '/',
    element: <DashboardPage favorites={<FavoritesPreview variant="cards" limit={4} />} claimsInProgress={<ClaimsInProgress limit={2} />} />,
    handle: handle({ title: '工作總覽', tab: 'home', home: true, rail: <HomeRail /> }),
  },
  { path: 'recent', element: <RecentPage />, handle: handle({ title: '最近查詢', tab: 'home', back: routes.home }) },
  { path: 'search', element: <SearchPage />, handle: handle({ title: '搜尋', tab: 'home', back: routes.home }) },
  {
    path: 'catalog',
    element: <CatalogPage />,
    handle: handle({ title: '保單查詢', tab: 'catalog' }),
    children: [{ path: ':productId', element: <ProductDetailPage />, handle: handle({ title: '商品詳情', tab: 'catalog', back: routes.catalog }) }],
  },
  { path: 'clauses/:documentId', element: <ClauseReaderPage />, handle: handle({ title: '保單條款', tab: 'catalog', back: routes.catalog }) },
  { path: 'assistant/:conversationId?', element: <AssistantPage />, handle: handle({ title: 'AI 助理', tab: 'assistant' }) },
  { path: 'claims', element: <ClaimsListPage />, handle: handle({ title: '理賠分析', tab: 'claims' }) },
  { path: 'claims/new', element: <NewClaimPage />, handle: handle({ title: '理賠分析', tab: 'claims', back: routes.claims }) },
  { path: 'claims/:caseId', element: <ClaimWizardPage />, handle: handle({ title: '理賠分析', tab: 'claims', back: routes.claims }) },
  { path: 'compare', element: <ComparePage />, handle: handle({ title: '商品比較', tab: 'more', back: routes.more }) },
  { path: 'medical', element: <MedicalPage />, handle: handle({ title: '醫療知識', tab: 'more', back: routes.more }) },
  { path: 'regulations', element: <RegulationsPage />, handle: handle({ title: '法規查詢', tab: 'more', back: routes.more }) },
  { path: 'regulations/:regulationId', element: <RegulationDetailPage />, handle: handle({ title: '法規條文', tab: 'more', back: routes.regulations }) },
  { path: 'documents', element: <DocumentsPage />, handle: handle({ title: '文件管理', tab: 'more', back: routes.more }) },
  { path: 'documents/:documentId', element: <DocumentDetailPage />, handle: handle({ title: '文件內容', tab: 'more', back: routes.documents }) },
  { path: 'favorites', element: <FavoritesPage />, handle: handle({ title: '我的收藏', tab: 'more', back: routes.more }) },
  { path: 'notifications', element: <NotificationsPage />, handle: handle({ title: '通知', tab: 'home', back: routes.home }) },
  { path: 'settings', element: <SettingsPage />, handle: handle({ title: '個人設定', tab: 'more', back: routes.more }) },
  { path: 'more', element: <MorePage />, handle: handle({ title: '更多', tab: 'more' }) },
  { path: '*', element: <NotFoundPage />, handle: handle({ title: '找不到頁面', tab: 'home', back: routes.home }) },
];

export const appRoutes: RouteObject[] = [
  { path: routes.signIn, element: <SignInPage /> },
  {
    element: (
      <RequireSession>
        <AppShell />
      </RequireSession>
    ),
    children: shellRoutes,
  },
];

export const appRouter = createBrowserRouter(appRoutes);
