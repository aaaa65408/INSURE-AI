# Integration Guide

1. Keep Sprint 9 as a separate package until the integration branch is ready.
2. Register `search` route in the existing backend bootstrap; do not replace earlier `create-app.ts`.
3. Implement `PolicySearchRepository` using the Sprint 1 schema and Sprint 7 reviewed clause fields.
4. Ensure user-scoped Supabase access and RLS remain active.
5. Add a dedicated server-side worker/indexer only when indexing volume requires it.
6. Do not expose service-role credentials to Android or ordinary API requests.
7. Run contract, RLS, historical-version, and retrieval regression tests before enabling AI Q&A retrieval.

The adapter contract deliberately does not assume that Sprint 1–8 have already been merged or deployed.
