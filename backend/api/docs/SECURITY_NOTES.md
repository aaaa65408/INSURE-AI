# Security notes

- Only the Supabase anon/publishable key is configured on this API scaffold.
- Never place `service_role` in Android, browser code, `.env.example`, Git, or chat.
- Each protected request must provide a Supabase access token.
- `auth.getUser(token)` validates the token with Supabase Auth.
- A user-scoped client forwards the same token to PostgREST so RLS policies apply.
- Do not log access tokens, Authorization headers, medical details, policyholder data, or raw OCR.
- The current catalog endpoint is read-only and returns verified products only.
- RLS is a second security boundary, not a substitute for endpoint authorization.
- Before production, add rate limits, CORS allowlist, audit events, request tracing, secret rotation,
  dependency scanning, and automated RLS tests for agent/reviewer/admin roles.
