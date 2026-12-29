import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AuthContainer } from '@features/auth/data/authContainer';
import type { SignInCredentials } from '@features/auth/domain/AuthRepository';
import { configureApiAuth } from '@shared/infrastructure/http/apiClient';
import { SessionContext, type SessionStatus, type SessionUser, type SessionValue } from '@shared/session/session';

interface AuthActions {
  signIn(credentials: SignInCredentials): Promise<void>;
  disclaimerAccepted: boolean;
  acceptDisclaimer(): void;
}

const AuthActionsContext = createContext<AuthActions | null>(null);

export function useAuthActions(): AuthActions {
  const value = useContext(AuthActionsContext);
  if (!value) throw new Error('AuthSessionProvider is missing');
  return value;
}

const RECHECK_MS = 60_000;

export function AuthSessionProvider({ container, children }: { container: AuthContainer; children: ReactNode }) {
  const { service, consent, mode } = container;
  const isDemo = mode === 'demo';
  const authAvailable = mode !== 'unavailable';
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [user, setUser] = useState<SessionUser | null>(null);
  const [consentTick, setConsentTick] = useState(0);

  const expire = useCallback(() => {
    setUser(null);
    setStatus('expired');
  }, []);

  useEffect(() => {
    let active = true;
    const check = (initial: boolean) =>
      service.restore().then(
        (outcome) => {
          if (!active) return;
          if (outcome.status === 'signed-in') {
            if (initial) setUser(outcome.user);
            setStatus('signed-in');
          } else if (outcome.status === 'expired') expire();
          else if (initial) setStatus('signed-out');
          else setStatus((current) => (current === 'signed-in' ? 'expired' : current));
        },
        () => active && initial && setStatus('signed-out'),
      );
    void check(true);
    const recheck = () => {
      if (document.visibilityState === 'visible') void check(false);
    };
    const timer = window.setInterval(recheck, RECHECK_MS);
    document.addEventListener('visibilitychange', recheck);
    configureApiAuth({ getAccessToken: () => service.getAccessToken(), onUnauthorized: expire });
    return () => {
      active = false;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', recheck);
      configureApiAuth(null);
    };
  }, [service, expire]);

  const session = useMemo<SessionValue>(
    () => ({
      status,
      user,
      authAvailable,
      isDemo,
      updateDisplayName: async (displayName) => {
        if (!user) throw new Error('SESSION_NOT_AVAILABLE');
        setUser(await service.updateDisplayName(user, displayName));
      },
      signOut: async () => {
        await service.signOut();
        setUser(null);
        setStatus('signed-out');
      },
    }),
    [status, user, authAvailable, isDemo, service],
  );

  const actions = useMemo<AuthActions>(
    () => ({
      signIn: async (credentials) => {
        const signedIn = await service.signIn(credentials);
        setUser(signedIn);
        setStatus('signed-in');
      },
      disclaimerAccepted: user ? consent.hasAccepted(user.id) : false,
      acceptDisclaimer: () => {
        if (user) consent.accept(user.id);
        setConsentTick((value) => value + 1);
      },
    }),
    // consentTick re-reads the stored consent after it changes.
    [service, consent, user, consentTick],
  );

  return (
    <SessionContext.Provider value={session}>
      <AuthActionsContext.Provider value={actions}>{children}</AuthActionsContext.Provider>
    </SessionContext.Provider>
  );
}
