import { AuthService } from '@features/auth/application/AuthService';
import { resolveAuthMode, type AuthMode } from '@features/auth/application/authMode';
import { DemoAuthRepository } from '@features/auth/data/DemoAuthRepository';
import { HttpProfileRepository } from '@features/auth/data/HttpProfileRepository';
import { LocalConsentStore } from '@features/auth/data/LocalConsentStore';
import { LocalProfileRepository } from '@features/auth/data/LocalProfileRepository';
import { SupabaseAuthRepository } from '@features/auth/data/SupabaseAuthRepository';
import { UnavailableAuthRepository } from '@features/auth/data/UnavailableAuthRepository';
import type { ConsentStore } from '@features/auth/domain/disclaimer';
import { isApiConfigured, isAuthConfigured, isDemoAuthRequested } from '@shared/config/env';

export interface AuthContainer {
  service: AuthService;
  consent: ConsentStore;
  mode: AuthMode;
}

/**
 * Real provider when the build is configured for it; otherwise sign-in is refused.
 * `import.meta.env.DEV` is written out here so the bundler drops the demo account from every build.
 */
export function createAuthContainer(): AuthContainer {
  const consent = new LocalConsentStore();
  const mode = resolveAuthMode({
    authConfigured: isAuthConfigured,
    devServer: import.meta.env.DEV,
    demoRequested: isDemoAuthRequested,
  });
  if (mode === 'supabase') {
    const auth = new SupabaseAuthRepository();
    const profiles = isApiConfigured ? new HttpProfileRepository() : new LocalProfileRepository();
    return { service: new AuthService(auth, auth, profiles), consent, mode };
  }
  if (import.meta.env.DEV && mode === 'demo') {
    const demo = new DemoAuthRepository();
    return { service: new AuthService(demo, demo, new LocalProfileRepository('王小明')), consent, mode };
  }
  const unavailable = new UnavailableAuthRepository();
  return { service: new AuthService(unavailable, unavailable, new LocalProfileRepository()), consent, mode: 'unavailable' };
}
