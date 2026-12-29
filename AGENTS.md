# Project rules

- The project root is the INSURE-AI repository root: the client (former `apps/android-client`) sits at the root, next to `backend/api`, `packages/`, `supabase/` and `docs/`. Why: the user keeps everything in one repo. `.lovable/` and `.oj-cache/` are not part of it.
- Stack is fixed: React 19, react-router-dom 7, Vite, Capacitor 7, TypeScript, Vitest, ESLint boundaries. No Tailwind, no UI library, no TanStack. Why: locked by the user; `capacitor.config.ts`, package scripts and CI stay as they are.
- Styling is plain CSS with variables from `src/shared/ui/styles/tokens.css`; light/dark switch by `data-theme`. Why: one design system for every feature. The Tailwind folder guides do not apply here.
- Follow `docs/ARCHITECTURE_RULES.md`: `domain` / `application` / `data` / `presentation` per feature, public `index.ts`, files about 150–250 lines. Why: enforced by review and by `npm run lint`.
- Features never import each other; cross-feature behaviour goes through `src/shared/ports` and is wired in `src/app/bootstrap/AppProviders.tsx`, or is composed in `src/app/navigation/router.tsx`. Why: the boundaries lint rule fails otherwise.
- All data goes through a repository interface in `domain`; the feature's `data/*Container.ts` picks the API adapter or the mock from `src/shared/config/env.ts`. Why: mocks must be replaceable by real APIs without touching screens; UI never calls Supabase.
- Async screens render through `AsyncView` (loading, empty, error, retry); requests take an `AbortSignal`. Why: stability rules.
- Sheets, drawers and dialogs that can be dismissed open through `useOverlayRoute`. Why: the Android back key must close them before leaving the page.
- Mock data types mirror `packages/*` domain models and `backend/api` DTOs; change `backend/`, `supabase/` or `packages/` only when the user asks.
- `android/` and `ios/` are committed Capacitor projects; paths in them point at `../node_modules`, never a sandbox path, and signing values come only from CI environment variables. Why: GitHub Actions builds the installers from these folders and no key may live in the repo.
- CI workflows locate the client in the repo root or `apps/android-client` and install by whichever lockfile exists. Why: the same files must work in the Lovable-synced repo and in the monorepo.
- Sign-in fails closed: `authMode.ts` picks Supabase when configured, otherwise `UnavailableAuthRepository`; the demo repository is reachable only behind `import.meta.env.DEV` plus `VITE_ENABLE_DEMO_AUTH=true`. Why: an installer must never accept arbitrary credentials.
- Client tooling (tsconfig, ESLint, Vitest, Vite) covers `src/` only; `backend/api` keeps its own package.json, tsconfig and vitest.config and is run from its folder. Why: the API deploys to Render on its own and must not leak into the app bundle.
- `supabase/migrations` are files only: never run them against a database and never enable Lovable Cloud. Why: the app connects to the user's own Supabase.
