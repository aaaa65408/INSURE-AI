import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthActions } from '@features/auth/presentation/AuthSessionProvider';
import { DisclaimerGate } from '@features/auth/presentation/DisclaimerGate';
import { routes } from '@shared/navigation/routes';
import { useSession } from '@shared/session/session';
import { LoadingState } from '@shared/ui/States';

export interface SignInLocationState {
  from?: string;
  reason?: 'expired';
}

/** Guards signed-in pages; remembers where the user was so sign-in can return there. */
export function RequireSession({ children }: { children: ReactNode }) {
  const { status } = useSession();
  const { disclaimerAccepted } = useAuthActions();
  const location = useLocation();

  if (status === 'loading') {
    return (
      <div className="page" style={{ paddingTop: 80 }}>
        <LoadingState label="正在確認登入狀態…" />
      </div>
    );
  }

  if (status !== 'signed-in') {
    const state: SignInLocationState = {
      from: location.pathname + location.search,
      reason: status === 'expired' ? 'expired' : undefined,
    };
    return <Navigate to={routes.signIn} replace state={state} />;
  }

  return (
    <>
      {children}
      {!disclaimerAccepted && <DisclaimerGate />}
    </>
  );
}
