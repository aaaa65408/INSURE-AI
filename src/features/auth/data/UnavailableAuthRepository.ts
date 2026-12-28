import type { AuthRepository, AuthenticatedUser, SignInCredentials } from '@features/auth/domain/AuthRepository';

export class UnavailableAuthRepository implements AuthRepository {
  async signIn(_credentials: SignInCredentials): Promise<AuthenticatedUser> {
    throw new Error('AUTH_PROVIDER_NOT_CONFIGURED');
  }

  async signOut(): Promise<void> {
    throw new Error('AUTH_PROVIDER_NOT_CONFIGURED');
  }
}
