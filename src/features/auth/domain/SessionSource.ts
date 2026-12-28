import type { AuthenticatedUser } from '@features/auth/domain/AuthRepository';

export type RestoredSession =
  | { status: 'active'; user: AuthenticatedUser }
  | { status: 'expired' }
  | { status: 'none' };

/** Reads the session kept by the sign-in provider between app launches. */
export interface SessionSource {
  restore(): Promise<RestoredSession>;
  getAccessToken(): Promise<string | null>;
}
