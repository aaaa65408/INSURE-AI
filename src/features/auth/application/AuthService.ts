import { SignInUseCase } from '@features/auth/application/SignInUseCase';
import type { AuthRepository, AuthenticatedUser, SignInCredentials } from '@features/auth/domain/AuthRepository';
import { DISPLAY_NAME_MAX, type ProfileRepository } from '@features/auth/domain/ProfileRepository';
import type { SessionSource } from '@features/auth/domain/SessionSource';
import type { SessionUser } from '@shared/session/session';

export type RestoreOutcome = { status: 'signed-in'; user: SessionUser } | { status: 'signed-out' } | { status: 'expired' };

/** Sign-in, session restore, profile and sign-out behind the domain contracts. */
export class AuthService {
  private readonly signInUseCase: SignInUseCase;

  constructor(
    private readonly auth: AuthRepository,
    private readonly sessions: SessionSource,
    private readonly profiles: ProfileRepository,
  ) {
    this.signInUseCase = new SignInUseCase(auth);
  }

  async restore(): Promise<RestoreOutcome> {
    const restored = await this.sessions.restore();
    if (restored.status === 'expired') return { status: 'expired' };
    if (restored.status === 'none') return { status: 'signed-out' };
    return { status: 'signed-in', user: await this.loadUser(restored.user) };
  }

  async signIn(credentials: SignInCredentials): Promise<SessionUser> {
    const email = credentials.email.trim();
    if (email && !/^\S+@\S+\.\S+$/.test(email)) throw new Error('EMAIL_INVALID');
    const user = await this.signInUseCase.execute({ email, password: credentials.password });
    return this.loadUser(user);
  }

  async updateDisplayName(user: SessionUser, displayName: string): Promise<SessionUser> {
    const name = displayName.trim();
    if (!name) throw new Error('DISPLAY_NAME_REQUIRED');
    if (name.length > DISPLAY_NAME_MAX) throw new Error('DISPLAY_NAME_TOO_LONG');
    const profile = await this.profiles.updateDisplayName({ id: user.id, email: user.email ?? '' }, name);
    return { ...user, displayName: profile.displayName, roles: profile.roles };
  }

  signOut(): Promise<void> {
    return this.auth.signOut();
  }

  getAccessToken(): Promise<string | null> {
    return this.sessions.getAccessToken();
  }

  private async loadUser(user: AuthenticatedUser): Promise<SessionUser> {
    const profile = await this.profiles.getCurrentProfile(user);
    return { id: profile.userId, email: profile.email, displayName: profile.displayName, roles: profile.roles };
  }
}
