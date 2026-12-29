const raw = import.meta.env;

export const env = {
  appName: raw.VITE_APP_NAME || 'INSURE AI',
  apiBaseUrl: (raw.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, ''),
  supabaseUrl: (raw.VITE_SUPABASE_URL ?? '').trim(),
  supabaseAnonKey: (raw.VITE_SUPABASE_ANON_KEY ?? '').trim(),
} as const;

/** True when the app is built against the real backend API. */
export const isApiConfigured = env.apiBaseUrl.length > 0;

/** True when the real sign-in provider is available. */
export const isAuthConfigured = env.supabaseUrl.length > 0 && env.supabaseAnonKey.length > 0;

/**
 * Explicit opt-in to the demo account. It only takes effect on the local dev server:
 * the auth container also requires `import.meta.env.DEV`, which is false in every build.
 */
export const isDemoAuthRequested = raw.VITE_ENABLE_DEMO_AUTH === 'true';
