import type { AuthenticatedUser } from '@features/auth/domain/AuthRepository';
import type { ProfileRepository, UserProfile } from '@features/auth/domain/ProfileRepository';
import { readJson, writeJson } from '@shared/infrastructure/storage/localStore';

const key = (userId: string) => `profile:${userId}`;

/** Profile kept on the device when the API is not configured (demo mode). */
export class LocalProfileRepository implements ProfileRepository {
  constructor(private readonly defaultDisplayName: string | null = null) {}

  async getCurrentProfile(user: AuthenticatedUser): Promise<UserProfile> {
    const stored = readJson<{ displayName: string | null } | null>(key(user.id), null);
    return {
      userId: user.id,
      email: user.email || null,
      displayName: stored ? stored.displayName : this.defaultDisplayName,
      roles: ['agent'],
    };
  }

  async updateDisplayName(user: AuthenticatedUser, displayName: string): Promise<UserProfile> {
    writeJson(key(user.id), { displayName });
    return this.getCurrentProfile(user);
  }
}
