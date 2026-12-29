import type { CurrentUserProfile } from "../../domain/profile.js";

export interface AuthUserRepository {
  getCurrentUser(userId: string, email: string | null): Promise<CurrentUserProfile>;
  updateDisplayName(userId: string, displayName: string): Promise<CurrentUserProfile>;
}
