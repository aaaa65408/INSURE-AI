import { DISPLAY_NAME_MAX, type LocalProfile, type ProfileRepository } from '@features/profile/domain/ProfileRepository';

/** Local profile rules. There is no sign-in in phase 1, so there is nothing to authenticate. */
export class ProfileService {
  constructor(private readonly profiles: ProfileRepository) {}

  load(): Promise<LocalProfile> {
    return this.profiles.load();
  }

  updateDisplayName(displayName: string): Promise<LocalProfile> {
    const name = displayName.trim();
    if (!name) throw new Error('DISPLAY_NAME_REQUIRED');
    if (name.length > DISPLAY_NAME_MAX) throw new Error('DISPLAY_NAME_TOO_LONG');
    return this.profiles.saveDisplayName(name);
  }
}
