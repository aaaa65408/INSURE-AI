import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AppEnv } from "./env.js";

export function createUserSupabaseClient(
  env: AppEnv,
  accessToken: string
): SupabaseClient {
  return createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    },
    global: {
      headers: { Authorization: `Bearer ${accessToken}` }
    }
  });
}
