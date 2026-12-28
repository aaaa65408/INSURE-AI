import type { AuthRepository, AuthenticatedUser, SignInCredentials } from '@features/auth/domain/AuthRepository';
import type { RestoredSession, SessionSource } from '@features/auth/domain/SessionSource';
import { readJson, removeKey, writeJson } from '@shared/infrastructure/storage/localStore';
import { mockDelay } from '@shared/utils/mockDelay';

interface StoredSession {
  user: AuthenticatedUser;
  expiresAt: number;
}

const KEY = 'demo-session';
export const DEMO_SESSION_MS = 12 * 60 * 60 * 1000;
export const DEMO_MIN_PASSWORD = 6;

/**
 * Demo sign-in used only when no real provider is configured in the build.
 * It keeps no password and talks to no server; the sign-in page says so.
 */
export class DemoAuthRepository implements AuthRepository, SessionSource {
  constructor(private readonly now: () => number = Date.now) {}

  async signIn(credentials: SignInCredentials): Promise<AuthenticatedUser> {
    await mockDelay();
    if (credentials.password.length < DEMO_MIN_PASSWORD) throw new Error('INVALID_CREDENTIALS');
    const email = credentials.email.trim().toLowerCase();
    const user = { id: `demo-${email}`, email };
    writeJson<StoredSession>(KEY, { user, expiresAt: this.now() + DEMO_SESSION_MS });
    return user;
  }

  async signOut(): Promise<void> {
    removeKey(KEY);
  }

  async restore(): Promise<RestoredSession> {
    const stored = readJson<StoredSession | null>(KEY, null);
    if (!stored) return { status: 'none' };
    // The expired record stays until the next sign-in or sign-out, so the user is told why they must sign in again.
    if (stored.expiresAt <= this.now()) return { status: 'expired' };
    return { status: 'active', user: stored.user };
  }

  async getAccessToken(): Promise<string | null> {
    return null;
  }
}
