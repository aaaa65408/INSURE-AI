import { useEffect, useState } from 'react';

export function useMediaQuery(query: string): boolean {
  const read = () => typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
  const [matches, setMatches] = useState(read);

  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const list = window.matchMedia(query);
    const update = () => setMatches(list.matches);
    update();
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, [query]);

  return matches;
}

/** Sidebar layout starts here; below it the app uses the phone bottom navigation. */
export const WIDE_QUERY = '(min-width: 600px)';
/** Two-pane layouts (list + detail, chat + history) start here. */
export const TWO_PANE_QUERY = '(min-width: 1000px)';
