import type { AuthenticatedUser } from '@features/auth/domain/AuthRepository';
import type { ProfileRepository, UserProfile } from '@features/auth/domain/ProfileRepository';
import { apiRequest } from '@shared/infrastructure/http/apiClient';

/** GET / PATCH /api/v1/auth/me */
export class HttpProfileRepository implements ProfileRepository {
  getCurrentProfile(_user: AuthenticatedUser, signal?: AbortSignal): Promise<UserProfile> {
    return apiRequest<UserProfile>('/api/v1/auth/me', { signal });
  }

  updateDisplayName(_user: AuthenticatedUser, displayName: string): Promise<UserProfile> {
    return apiRequest<UserProfile>('/api/v1/auth/me', { method: 'PATCH', body: { displayName } });
  }
}
