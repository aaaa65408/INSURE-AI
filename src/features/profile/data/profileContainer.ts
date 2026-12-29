import { ProfileService } from '@features/profile/application/ProfileService';
import { LocalConsentStore } from '@features/profile/data/LocalConsentStore';
import { LocalProfileRepository } from '@features/profile/data/LocalProfileRepository';
import type { ConsentStore } from '@features/profile/domain/disclaimer';

export interface ProfileContainer {
  service: ProfileService;
  consent: ConsentStore;
}

/** Everything here stays on the device; no network, key or account is needed. */
export function createProfileContainer(): ProfileContainer {
  return { service: new ProfileService(new LocalProfileRepository()), consent: new LocalConsentStore() };
}
