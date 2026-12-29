# Sprint 1 Database Validation

## Apply in a disposable Supabase development project
1. Run `supabase/migrations/0001_insure_ai_core.sql`.
2. Run `supabase/seed.sql`.
3. Run `supabase/tests/0001_smoke_test.sql`.
4. Perform the authorization tests below using separate authenticated accounts.

## Manual RLS tests
- Newly registered users receive only the `agent` role.
- An agent cannot add `reviewer` or `admin` to their own roles.
- Agent A cannot read/update/delete Agent B's bookmarks or search history.
- Agents cannot read unverified products or unverified versions.
- Agents cannot read raw documents, OCR pages, clauses or unreviewed claim rules.
- Reviewer/admin can manage catalog and document ingestion data.
- Storage bucket `policy-documents` is private; agents cannot download objects.
- Profile update permission is limited to `display_name`.

## Important model rules
- Product and product version are separate. Discontinued product does not mean existing contracts ended.
- Contract wording effective dates and sales dates are separate fields.
- Publicly reachable PDF does not automatically grant commercial redistribution rights. Track source permissions.
- Claim rules are research aids, not final claim decisions.
- Embeddings are deferred until the embedding model and vector dimensions are chosen.

## Before production
- Review all policies with actual project roles and anon/authenticated grants.
- Add RLS integration tests using two user accounts and staff accounts.
- Add audit triggers for sensitive edits.
- Add secure worker job-claim RPC using row locking and idempotency.
- Define document object path rules and signed URL expiration.
- Add a reviewed publication workflow for agent-visible policy excerpts.
- Review storage policy behavior and Supabase extension availability.
- Do not put service-role keys in Android.
