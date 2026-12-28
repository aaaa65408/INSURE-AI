import type { AuthenticatedUser } from '@features/auth/domain/AuthRepository';
import type { AppRole } from '@shared/session/session';

/** Mirrors the API's CurrentUserProfile (GET /api/v1/auth/me). */
export interface UserProfile {
  readonly userId: string;
  readonly email: string | null;
  readonly displayName: string | null;
  readonly roles: readonly AppRole[];
}

export interface ProfileRepository {
  getCurrentProfile(user: AuthenticatedUser, signal?: AbortSignal): Promise<UserProfile>;
  updateDisplayName(user: AuthenticatedUser, displayName: string): Promise<UserProfile>;
}

export const DISPLAY_NAME_MAX = 80;
