import { createContext, useContext } from 'react';

/** The person using this device. Phase 1 has no accounts, so there is no e-mail, role or sign-out. */
export interface SessionUser {
  readonly id: string;
  readonly displayName: string | null;
}

export type SessionStatus = 'loading' | 'ready';

export interface SessionValue {
  readonly status: SessionStatus;
  readonly user: SessionUser | null;
  updateDisplayName(displayName: string): Promise<void>;
}

const noSession: SessionValue = {
  status: 'loading',
  user: null,
  updateDisplayName: () => Promise.reject(new Error('SESSION_NOT_AVAILABLE')),
};

export const SessionContext = createContext<SessionValue>(noSession);

export function useSession(): SessionValue {
  return useContext(SessionContext);
}

export function userInitial(user: SessionUser | null): string {
  const source = user?.displayName?.trim() || '';
  return source ? source.slice(0, 1).toUpperCase() : '？';
}
