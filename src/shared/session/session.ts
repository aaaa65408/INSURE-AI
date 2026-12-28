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
  /** True when sign-in runs on the built-in demo account instead of the real provider. */
  readonly isDemo: boolean;
  updateDisplayName(displayName: string): Promise<void>;
  signOut(): Promise<void>;
}

const noSession: SessionValue = {
  status: 'signed-out',
  user: null,
  isDemo: true,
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
