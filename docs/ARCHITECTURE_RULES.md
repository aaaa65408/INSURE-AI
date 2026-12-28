# INSURE AI V2 Architecture Rules

## Dependency direction
- Presentation -> Application
- Application -> Domain contracts
- Data -> Domain repository contracts
- Infrastructure -> external SDKs/platform APIs
- Domain -> no UI/framework/network/database dependencies

## Module isolation
Features expose only a public `index.ts` facade. Other features must not import another feature's internal folders. Shared code must remain generic and domain-neutral.

## File boundaries
One responsibility per file. Target 150–250 lines; review above ~300. Keep DTO, domain entity, and UI view model separate. No god services or global all-purpose state.

## Stability
Network calls require timeout/cancellation. OCR, embedding and AI run as background jobs. Paginate large lists and incrementally load PDFs. Every async screen defines loading/empty/error/retry states. Contain render failures with Error Boundaries. Never put full PDFs/OCR corpora in global UI state.

## Security
No secrets in source control. No claim/medical contents in telemetry. UI never calls Supabase directly. RLS and authorization tests are mandatory before production.

## Change workflow
Domain contract -> use case -> adapter -> presentation -> tests -> typecheck/lint/test/build.
