const raw = import.meta.env;

export const env = {
  appName: raw.VITE_APP_NAME || 'INSURE AI',
  apiBaseUrl: (raw.VITE_API_BASE_URL ?? '').replace(/\/+$/, ''),
  supabaseUrl: raw.VITE_SUPABASE_URL ?? '',
  supabaseAnonKey: raw.VITE_SUPABASE_ANON_KEY ?? '',
} as const;

/** True when the app is built against the real backend API. */
export const isApiConfigured = env.apiBaseUrl.length > 0;

/** True when the real sign-in provider is available. */
export const isAuthConfigured = env.supabaseUrl.length > 0 && env.supabaseAnonKey.length > 0;
