import type { AuthRepository, AuthenticatedUser, SignInCredentials } from '@features/auth/domain/AuthRepository';

export class SignInUseCase {
  constructor(private readonly repository: AuthRepository) {}

  execute(credentials: SignInCredentials): Promise<AuthenticatedUser> {
    if (!credentials.email.trim()) return Promise.reject(new Error('EMAIL_REQUIRED'));
    if (!credentials.password) return Promise.reject(new Error('PASSWORD_REQUIRED'));
    return this.repository.signIn(credentials);
  }
}
