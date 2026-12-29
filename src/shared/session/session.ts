import { createContext, useContext } from 'react';

export type AppRole = 'agent' | 'reviewer' | 'admin';

export const ROLE_LABEL: Record<AppRole, string> = {
  agent: '業務員',
  reviewer: '審核員',
  admin: '管理員',
};

export interface SessionUser {
  readonly id: string;
  readonly email: string | null;
  readonly displayName: string | null;
  readonly roles: readonly AppRole[];
}

export type SessionStatus = 'loading' | 'signed-out' | 'signed-in' | 'expired';

export interface SessionValue {
  readonly status: SessionStatus;
  readonly user: SessionUser | null;
  /** False when the build has no sign-in provider: nobody can sign in. */
  readonly authAvailable: boolean;
  /** True only on the local dev server with the demo account switched on. */
  readonly isDemo: boolean;
  updateDisplayName(displayName: string): Promise<void>;
  signOut(): Promise<void>;
}

const noSession: SessionValue = {
  status: 'signed-out',
  user: null,
  authAvailable: false,
  isDemo: false,
  updateDisplayName: () => Promise.reject(new Error('SESSION_NOT_AVAILABLE')),
  signOut: () => Promise.resolve(),
};

export const SessionContext = createContext<SessionValue>(noSession);

export function useSession(): SessionValue {
  return useContext(SessionContext);
}

export function userInitial(user: SessionUser | null): string {
  const source = user?.displayName?.trim() || user?.email?.trim() || '';
  return source ? source.slice(0, 1).toUpperCase() : '？';
}
