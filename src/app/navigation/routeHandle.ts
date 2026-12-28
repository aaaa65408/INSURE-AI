import type { ReactNode } from 'react';
import { useMatches } from 'react-router-dom';

export type NavTab = 'home' | 'catalog' | 'assistant' | 'claims' | 'more';

/** Per-route information the shell needs: title, active tab, back target and optional right rail. */
export interface RouteHandle {
  title: string;
  tab: NavTab;
  /** Fallback page for the back button when there is no history (deep link). */
  back?: string;
  /** Home shows the brand instead of a title on phones. */
  home?: boolean;
  /** Extra column on the right for tablet landscape and desktop. */
  rail?: ReactNode;
}

const FALLBACK: RouteHandle = { title: 'INSURE AI', tab: 'home' };

export function useRouteHandle(): RouteHandle {
  const matches = useMatches();
  for (let index = matches.length - 1; index >= 0; index -= 1) {
    const handle = matches[index].handle as RouteHandle | undefined;
    if (handle) return handle;
  }
  return FALLBACK;
}
