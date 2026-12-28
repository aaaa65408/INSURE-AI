import { AuthService } from '@features/auth/application/AuthService';
import { DemoAuthRepository } from '@features/auth/data/DemoAuthRepository';
import { HttpProfileRepository } from '@features/auth/data/HttpProfileRepository';
import { LocalConsentStore } from '@features/auth/data/LocalConsentStore';
import { LocalProfileRepository } from '@features/auth/data/LocalProfileRepository';
import { SupabaseAuthRepository } from '@features/auth/data/SupabaseAuthRepository';
import type { ConsentStore } from '@features/auth/domain/disclaimer';
import { isApiConfigured, isAuthConfigured } from '@shared/config/env';

export interface AuthContainer {
  service: AuthService;
  consent: ConsentStore;
  isDemo: boolean;
}

/** Real provider when the build is configured for it; demo account otherwise. */
export function createAuthContainer(): AuthContainer {
  const consent = new LocalConsentStore();
  if (isAuthConfigured) {
    const auth = new SupabaseAuthRepository();
    const profiles = isApiConfigured ? new HttpProfileRepository() : new LocalProfileRepository();
    return { service: new AuthService(auth, auth, profiles), consent, isDemo: false };
  }
  const demo = new DemoAuthRepository();
  return { service: new AuthService(demo, demo, new LocalProfileRepository('王小明')), consent, isDemo: true };
}
