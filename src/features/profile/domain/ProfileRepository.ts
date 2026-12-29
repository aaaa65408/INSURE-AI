/** The person using this device. Phase 1 has no accounts: the profile never leaves the device. */
export interface LocalProfile {
  readonly id: string;
  readonly displayName: string | null;
}

export interface ProfileRepository {
  load(): Promise<LocalProfile>;
  saveDisplayName(displayName: string): Promise<LocalProfile>;
}

export const DISPLAY_NAME_MAX = 80;
