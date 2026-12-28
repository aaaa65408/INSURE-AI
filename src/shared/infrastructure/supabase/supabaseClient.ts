import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env, isAuthConfigured } from '@shared/config/env';

let client: SupabaseClient | null = null;

/**
 * Infrastructure-only access to the Supabase SDK (sign-in and signed uploads).
 * Presentation code must never import this file; data adapters do.
 */
export function getSupabaseClient(): SupabaseClient {
  if (!isAuthConfigured) throw new Error('AUTH_PROVIDER_NOT_CONFIGURED');
  client ??= createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { persistSession: true, autoRefreshToken: true },
  });
  return client;
}
