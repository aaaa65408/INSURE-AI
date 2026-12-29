import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { ProfileContainer } from '@features/profile/data/profileContainer';
import { SessionContext, type SessionStatus, type SessionUser, type SessionValue } from '@shared/session/session';

interface ConsentActions {
  disclaimerAccepted: boolean;
  acceptDisclaimer(): void;
}

const ConsentContext = createContext<ConsentActions | null>(null);

export function useConsent(): ConsentActions {
  const value = useContext(ConsentContext);
  if (!value) throw new Error('LocalProfileProvider is missing');
  return value;
}

/** Provides the local device profile to the app. There is no sign-in, so it is ready as soon as it is read. */
export function LocalProfileProvider({ container, children }: { container: ProfileContainer; children: ReactNode }) {
  const { service, consent } = container;
  const [status, setStatus] = useState<SessionStatus>('loading');
  const [user, setUser] = useState<SessionUser | null>(null);
  const [consentTick, setConsentTick] = useState(0);

  useEffect(() => {
    let active = true;
    const ready = (profile: SessionUser) => {
      if (!active) return;
      setUser(profile);
      setStatus('ready');
    };
    // A device that cannot read its storage still gets a working, unnamed profile.
    service.load().then(ready, () => ready({ id: 'local-device', displayName: null }));
    return () => {
      active = false;
    };
  }, [service]);

  const session = useMemo<SessionValue>(
    () => ({
      status,
      user,
      updateDisplayName: async (displayName) => setUser(await service.updateDisplayName(displayName)),
    }),
    [status, user, service],
  );

  const actions = useMemo<ConsentActions>(
    () => ({
      disclaimerAccepted: user ? consent.hasAccepted(user.id) : false,
      acceptDisclaimer: () => {
        if (user) consent.accept(user.id);
        setConsentTick((value) => value + 1);
      },
    }),
    // consentTick re-reads the stored consent after it changes.
    [consent, user, consentTick],
  );

  return (
    <SessionContext.Provider value={session}>
      <ConsentContext.Provider value={actions}>{children}</ConsentContext.Provider>
    </SessionContext.Provider>
  );
}
