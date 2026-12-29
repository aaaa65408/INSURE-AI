export type AuthMode = 'supabase' | 'demo' | 'unavailable';

export interface AuthModeInput {
  /** Supabase URL and anon key are both present in the build. */
  authConfigured: boolean;
  /** True only on the local dev server; false in every build, including the Android and iOS installers. */
  devServer: boolean;
  /** `VITE_ENABLE_DEMO_AUTH=true` was set on purpose. */
  demoRequested: boolean;
}

/**
 * Fail closed: without a real sign-in provider nobody can sign in.
 * The demo account exists only on the local dev server and only when it is switched on explicitly.
 */
export function resolveAuthMode({ authConfigured, devServer, demoRequested }: AuthModeInput): AuthMode {
  if (authConfigured) return 'supabase';
  if (devServer && demoRequested) return 'demo';
  return 'unavailable';
}
