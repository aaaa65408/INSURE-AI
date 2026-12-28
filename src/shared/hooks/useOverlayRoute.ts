import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

interface OverlayState {
  overlay?: string;
}

/**
 * Open/close state for sheets, drawers and dialogs kept in the history entry,
 * so the Android back key (and browser Back) closes the overlay before leaving the page.
 */
export function useOverlayRoute(id: string) {
  const location = useLocation();
  const navigate = useNavigate();
  const state = (location.state ?? null) as OverlayState | null;
  const open = state?.overlay === id;

  const show = useCallback(() => {
    navigate(
      { pathname: location.pathname, search: location.search, hash: location.hash },
      { state: { ...(state ?? {}), overlay: id } },
    );
  }, [navigate, location.pathname, location.search, location.hash, state, id]);

  const hide = useCallback(() => {
    if (open) navigate(-1);
  }, [navigate, open]);

  return { open, show, hide };
}
