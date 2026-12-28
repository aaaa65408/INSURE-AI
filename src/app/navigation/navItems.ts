import type { NavTab } from '@app/navigation/routeHandle';
import { routes } from '@shared/navigation/routes';

export interface NavItem {
  label: string;
  to: string;
  /** Path prefixes that keep this item highlighted. */
  match: string[];
}

/** Phone bottom navigation. */
export const BOTTOM_NAV: (NavItem & { tab: NavTab })[] = [
  { tab: 'home', label: '首頁', to: routes.home, match: [] },
  { tab: 'catalog', label: '查詢', to: routes.catalog, match: [] },
  { tab: 'assistant', label: 'AI 助理', to: routes.assistant(), match: [] },
  { tab: 'claims', label: '理賠', to: routes.claims, match: [] },
  { tab: 'more', label: '更多', to: routes.more, match: [] },
];

/** Sidebar for tablet and desktop: main destinations, then the rest. */
export const SIDEBAR_MAIN: NavItem[] = [
  { label: '首頁', to: routes.home, match: ['/recent', '/search', '/notifications'] },
  { label: '保單查詢', to: routes.catalog, match: ['/catalog', '/clauses'] },
  { label: 'AI 助理', to: routes.assistant(), match: ['/assistant'] },
  { label: '理賠分析', to: routes.claims, match: ['/claims'] },
];

export const SIDEBAR_MORE: NavItem[] = [
  { label: '商品比較', to: routes.compare, match: ['/compare'] },
  { label: '醫療知識', to: routes.medical(), match: ['/medical'] },
  { label: '法規查詢', to: routes.regulations, match: ['/regulations'] },
  { label: '文件管理', to: routes.documents, match: ['/documents'] },
  { label: '我的收藏', to: routes.favorites, match: ['/favorites'] },
];

export function isActive(item: NavItem, pathname: string): boolean {
  if (item.to === routes.home && pathname === '/') return true;
  return item.match.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}
