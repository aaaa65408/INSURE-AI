import type { LocalProfile, ProfileRepository } from '@features/profile/domain/ProfileRepository';
import { readJson, writeJson } from '@shared/infrastructure/storage/localStore';

const DEVICE_USER_ID = 'local-device';
const KEY = `profile:${DEVICE_USER_ID}`;

/** Display name kept on this device only. Nothing is sent anywhere. */
export class LocalProfileRepository implements ProfileRepository {
  async load(): Promise<LocalProfile> {
    const stored = readJson<{ displayName: string | null } | null>(KEY, null);
    return { id: DEVICE_USER_ID, displayName: stored?.displayName ?? null };
  }

  async saveDisplayName(displayName: string): Promise<LocalProfile> {
    writeJson(KEY, { displayName });
    return this.load();
  }
}
