# INSURE AI

One repository for the whole product:

| Folder | What it is |
| --- | --- |
| `/` (this folder: `src/`, `android/`, `ios/`, `index.html`, `package.json`) | Web, Android and iOS client. React 19 + TypeScript + Vite + Capacitor 7. |
| `backend/api` | Fastify API. Its own `package.json`, `tsconfig.json` and tests; deployed to Render. |
| `packages/*` | Domain modules (search, medical, claims, comparison, document ingestion, product history). |
| `supabase/` | SQL migrations, seed and smoke test for the Supabase database. Files only; nothing here runs automatically. |
| `docs/` | Architecture rules, data governance, integration status and sprint notes. |

The client follows `docs/ARCHITECTURE_RULES.md`
(Presentation → Application → Domain, Data → Domain contracts, features exposed only through `index.ts`).
Its typecheck, lint, tests and build only look at `src/`; `backend/`, `packages/`, `supabase/` and `docs/` are outside them.

## Start

```bash
npm install
npm run dev        # http://localhost:8080
```

## Verify

```bash
npm run typecheck
npm run lint       # includes the feature-boundary rules
npm run test
npm run build
```

## Android and iOS projects

The native projects are committed in `android/` and `ios/` (Capacitor 7, appId `tw.insureai.app`, app name INSURE AI).

```bash
npm run build
npm run cap:sync && npm run cap:open:android      # Android Studio, JDK 21
npm run cap:sync:ios && npm run cap:open:ios      # Xcode 16 on a Mac (runs pod install)
```

Launcher icons and splash screens are generated from the 1024 px sources in `resources/`
(made from the original 1254 px robot-cat artwork). After changing a source, run `npm run assets:generate`.

## Installers from GitHub Actions

`.github/workflows/build-installers.yml` runs on every push to `main` (and on demand from the Actions page).
To download: open the repository on GitHub → **Actions** → **Build installers** → the latest run →
**Artifacts** at the bottom of the page. Artifacts are ZIP files kept for 90 days; a GitHub sign-in is required.

| Artifact | Contents | Built when |
| --- | --- | --- |
| `insure-ai-android-debug-apk` | Test APK, one file for phones and tablets. Install it by opening the file on the device and allowing installs from that source. | Always |
| `insure-ai-android-signed` | Signed release APK and AAB (the AAB is for Google Play). | Android secrets are set |
| `insure-ai-ios-simulator` | `App.app` for the iOS Simulator on a Mac (`xcrun simctl install booted App.app`). It cannot be installed on an iPhone. | Always |
| `insure-ai-ios-ipa` | IPA for real iPhones and iPads. | Apple secrets are set |

When the secrets are missing, the signed steps are skipped and the run still succeeds.
Set them in GitHub → **Settings → Secrets and variables → Actions → New repository secret**. Never commit their values.

Android signing:

| Secret | What it is |
| --- | --- |
| `ANDROID_KEYSTORE_BASE64` | Your upload keystore, Base64 encoded. Create one with `keytool -genkeypair -v -keystore release.keystore -alias <alias> -keyalg RSA -keysize 2048 -validity 10000`, then `base64 -w 0 release.keystore` (macOS: `base64 -i release.keystore`). Keep the keystore file safe: updates must be signed with the same key. |
| `ANDROID_KEYSTORE_PASSWORD` | The keystore password chosen in `keytool`. |
| `ANDROID_KEY_ALIAS` | The alias chosen in `keytool`. |
| `ANDROID_KEY_PASSWORD` | The key password chosen in `keytool` (often the same as the keystore password). |

iPhone and iPad signing (needs a paid Apple Developer Program membership; without it only the Simulator build is possible):

| Secret | What it is |
| --- | --- |
| `IOS_CERTIFICATE_P12_BASE64` | A signing certificate with its private key, exported from Keychain Access as `.p12`, Base64 encoded (`base64 -i certificate.p12`). Use an Apple Distribution certificate for Ad Hoc or App Store profiles, an Apple Development certificate for a development profile. Certificates are created at developer.apple.com → Certificates, Identifiers & Profiles. |
| `IOS_CERTIFICATE_PASSWORD` | The password set when exporting the `.p12`. |
| `IOS_PROVISIONING_PROFILE_BASE64` | A provisioning profile for the App ID `tw.insureai.app` that includes that certificate, downloaded from the same Apple page and Base64 encoded (`base64 -i profile.mobileprovision`). |

The team ID, profile name and export type are read from the profile. An **Ad Hoc** profile gives an IPA that installs
on the devices registered in that profile (for example with Apple Configurator or Xcode → Devices);
an **App Store** profile gives an IPA for TestFlight and App Store upload, which does not install directly.

The workflows find the client in the repository root or in `apps/android-client`. GitHub only runs workflows from
the repository root, so in the monorepo move `.github/workflows/*.yml` from this folder to the root `.github/workflows/`.
With a `bun.lock` they install with Bun, with a `package-lock.json` with `npm ci`, otherwise with `npm install`.

The hardware back key steps back through history (sheets and drawers are history entries, so they close first)
and leaves the app only from the first screen. Safe-area insets are applied to the top bar, bottom navigation and sheets.

## Configuration (`.env`, public values only)

Copy `.env.example` to `.env`. Every `VITE_` value is bundled into the app, so only public values belong here
(never the Supabase `service_role` key or a database password).

| Variable | Effect |
| --- | --- |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Required for sign-in (Supabase e-mail and password) and signed file uploads. |
| `VITE_API_BASE_URL` | Backend API on Render. Product catalogue, profile (`/api/v1/auth/me`), documents and OCR use it. |
| `VITE_ENABLE_DEMO_AUTH` | `true` enables a demo account on the local dev server only. Every build ignores it. |

Sign-in fails closed. When the two Supabase values are missing, the sign-in page says
「尚未連接資料庫，無法登入」, the form is disabled and no account is accepted. The demo account is never part of
a build (`npm run build`, Android, iOS); it exists only under `npm run dev` with `VITE_ENABLE_DEMO_AUTH=true`.

Screens without a live source (AI answers, search, medical, claims, comparison, regulations, and the catalogue and
documents while `VITE_API_BASE_URL` is empty) use sample data with fictional insurers and carry a 「示範資料」 label.

### Values for the GitHub Actions installers

`build-installers.yml` passes these three names to the web build. Add them in GitHub →
**Settings → Secrets and variables → Actions**, on the **Variables** tab (they are public values) or as
repository secrets; a variable wins when both exist.

| Name | Where to get it |
| --- | --- |
| `VITE_SUPABASE_URL` | Supabase dashboard → Project Settings → API → Project URL. |
| `VITE_SUPABASE_ANON_KEY` | Same page → Project API keys → `anon` `public`. Not the `service_role` key. |
| `VITE_API_BASE_URL` | The Render service URL of the backend, without a trailing slash. |

When they are missing the run still succeeds with a warning, but the installer it produces cannot sign anyone in.

## Backend API (`backend/api`)

The API is independent of the client: install, test and run it from its own folder.

```bash
cd backend/api
cp .env.example .env      # fill in SUPABASE_URL and SUPABASE_ANON_KEY (server side, never committed)
npm install
npm test                  # Vitest, tests/ only
npm run dev               # http://127.0.0.1:3000, GET /health
```

| Variable | Meaning |
| --- | --- |
| `SUPABASE_URL`, `SUPABASE_ANON_KEY` | The same Supabase project the client signs in to. The API calls it with the signed-in user's token, so row-level security applies. |
| `PORT` | Port to listen on (default 3000). Render sets it. |
| `HOST` | Address to bind (default `127.0.0.1`). Must be `0.0.0.0` on Render. |
| `LOG_LEVEL` | Log level (default `info`). |

### Deploying to Render

Create a **Web Service** from this repository with:

| Setting | Value |
| --- | --- |
| Root Directory | `backend/api` (the API's `package.json` lives there, not in `backend/`) |
| Runtime | Node 22 |
| Build Command | `npm install --include=dev` |
| Start Command | `npx tsx src/server.ts` |
| Health Check Path | `/health` |
| Environment | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `HOST=0.0.0.0` |

Then put the service URL in `VITE_API_BASE_URL` for the client (see above).

Known state of the API code, unchanged from the original monorepo: `npm run build` / `npm run typecheck` stop on
type errors in `import-row-schema.ts`, `catalog-route.ts` and `error-handler.ts`, and `npm run lint` cannot parse
TypeScript because the ESLint config has no TypeScript parser. That is why the start command above runs the source
with `tsx`. Once those are fixed, switch to Build `npm install --include=dev && npm run build` and Start `npm start`.

### Database (`supabase/`)

`supabase/migrations` is the migration sequence for your own Supabase project. Nothing in this repository applies
it. Review it and try it on a disposable Supabase project first (see `docs/integration/MIGRATION_NOTES.md` and
`docs/integration/STATUS.md`), then apply it yourself with the Supabase CLI or SQL editor.
Never put the `service_role` key in the client.

## Structure

```
src/app/            bootstrap (providers, error boundary), navigation (shell, router)
src/features/<x>/   domain · application · data · presentation · index.ts
src/shared/         ui (design system), ports, session, theme, infrastructure, utils
```

Features never import each other. They meet through `src/shared/ports` (bookmarks, compare basket,
activity log, version picker, session), which `src/app/bootstrap/AppProviders.tsx` wires to their owners.

## Routes

| Path | Screen | Data |
| --- | --- | --- |
| `/sign-in` | 登入（過期提示、登入後回原頁） | Supabase Auth (refused when not configured) |
| `/` | 首頁 | recents, favorites, claims (device) |
| `/search?q=&tab=` | 全域搜尋結果（全部／商品／條款／疾病） | mock |
| `/catalog`, `/catalog/:productId` | 保單查詢、商品詳情、依日期找適用版本 | API `catalog/*` / mock; history gaps and documents mock |
| `/clauses/:documentId?clause=` | 保單條款 | mock |
| `/assistant/:conversationId?` | AI 助理、對話紀錄 | mock |
| `/claims`, `/claims/new`, `/claims/:caseId` | 理賠分析紀錄與五步驟 | mock rules |
| `/compare` | 比較籃與商品比較 | mock |
| `/medical?q=` | 醫療知識 | mock |
| `/regulations`, `/regulations/:regulationId?article=` | 法規查詢 | mock (summaries) |
| `/documents`, `/documents/:documentId` | 文件管理、上傳、逐頁檢視 | API `documents/*`, `ocr/jobs` / mock |
| `/favorites`, `/notifications`, `/recent` | 我的收藏、通知中心、最近查詢 | device |
| `/settings`, `/more` | 個人設定、更多 | profile API / device |

## Design system

`src/shared/ui/styles/tokens.css` holds the colours for light and dark (`data-theme` on `<html>`), radii and sizes;
font size preference scales the root font size. No Tailwind or UI library. The robot-cat icon is
`src/shared/assets/app-icon.jpg` (logo and AI avatar only). Gold is used only for the favorite star.

## Not included

Reviewer workbench and role management; signing keys and store listings. 
Never commit secrets.
