import type { AuthRepository, AuthenticatedUser, SignInCredentials } from '@features/auth/domain/AuthRepository';
import type { RestoredSession, SessionSource } from '@features/auth/domain/SessionSource';
import { getSupabaseClient } from '@shared/infrastructure/supabase/supabaseClient';

/** Real sign-in provider. The only place in this feature that touches the Supabase SDK. */
export class SupabaseAuthRepository implements AuthRepository, SessionSource {
  async signIn(credentials: SignInCredentials): Promise<AuthenticatedUser> {
    const { data, error } = await getSupabaseClient().auth.signInWithPassword(credentials);
    if (error) {
      if (error.code === 'email_not_confirmed') throw new Error('EMAIL_NOT_CONFIRMED');
      // No HTTP answer (offline, wrong project URL) or a server fault is not a wrong password.
      if (!error.status || error.status >= 500) throw new Error('AUTH_SERVICE_UNREACHABLE');
      throw new Error('INVALID_CREDENTIALS');
    }
    if (!data.user || !data.session) throw new Error('INVALID_CREDENTIALS');
    return { id: data.user.id, email: data.user.email ?? credentials.email };
  }

  async signOut(): Promise<void> {
    await getSupabaseClient().auth.signOut();
  }

  async restore(): Promise<RestoredSession> {
    const { data, error } = await getSupabaseClient().auth.getSession();
    if (error) return { status: 'expired' };
    const user = data.session?.user;
    return user ? { status: 'active', user: { id: user.id, email: user.email ?? '' } } : { status: 'none' };
  }

  async getAccessToken(): Promise<string | null> {
    const { data } = await getSupabaseClient().auth.getSession();
    return data.session?.access_token ?? null;
  }
}
