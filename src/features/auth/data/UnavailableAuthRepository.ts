import type { AuthRepository, AuthenticatedUser, SignInCredentials } from '@features/auth/domain/AuthRepository';
import type { RestoredSession, SessionSource } from '@features/auth/domain/SessionSource';

/** Used when the build has no sign-in provider: every sign-in is refused and no stored session is honoured. */
export class UnavailableAuthRepository implements AuthRepository, SessionSource {
  async signIn(_credentials: SignInCredentials): Promise<AuthenticatedUser> {
    throw new Error('AUTH_PROVIDER_NOT_CONFIGURED');
  }

  async signOut(): Promise<void> {}

  async restore(): Promise<RestoredSession> {
    return { status: 'none' };
  }

  async getAccessToken(): Promise<string | null> {
    return null;
  }
}
