# INSURE AI

One repository for the whole product:

| Folder | What it is |
| --- | --- |
| `/` (this folder: `src/`, `android/`, `ios/`, `index.html`, `package.json`) | Web, Android and iOS client. React 19 + TypeScript + Vite + Capacitor 7. |
| `data/` | Public insurance data as JSON (companies, products, clause documents, product history, sources, update log). The app reads it from GitHub. |
| `scripts/data/` | Collect, check sources, build the manifest and validate `data/`. |
| `backend/api` | Fastify API from the earlier Supabase design. Kept for reference; **not used or deployed in phase 1**. |
| `packages/*` | Domain modules (search, medical, claims, comparison, document ingestion, product history). |
| `supabase/` | SQL migrations from the earlier design. Historical reference only; phase 1 does not deploy Supabase. |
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

## Phase 1: no Supabase, no sign-in, no paid service

The app starts and works with **no environment variable, key, account or server**. The Supabase SDK, the sign-in
and sign-up flow, the session checks, the API client and the storage upload adapter were removed from the client.
The display name, favourites, recent items, claim drafts and settings stay on the device.

| What | State in phase 1 |
| --- | --- |
| Insurer list | Real: 52 head offices from the government open-data set, refreshed by GitHub Actions. |
| Product search, filters by insurer / category / on sale or discontinued, product history, date lookup | Working on the public data files. The 8 products in them are **fictional samples** marked 「示範資料」; no real product has been entered yet. |
| Clause reader, comparison, AI assistant, claim analysis, medical, regulations, global search | Screens work on sample content, labelled 「示範資料」. |
| Documents and OCR | Local trial only: the file name is recorded on the device, nothing is uploaded or synced, OCR output is sample text. Do not put customer data in it. |
| Accounts, cloud sync, private policy storage | Not built. |

## Public data (`data/`)

Public information only. **Never put customer data, private policies or any personal document in this repository.**
`npm run data:validate` rejects records with fields such as `policyNumber`, `insured…`, `customer…`.

```
data/
  manifest.json             files the app downloads, with a SHA-256 each (generated)
  companies/*.json          insurers            official.json is generated from open data; sample.json is fictional
  products/*.json           products            + categories.json (category codes used by the app)
  historical-products/*.json  versions per product (sales period, wording period, reference number) and known gaps
  clauses/*.json            clause documents per version (title, type, pages, official PDF address)
  sources/sources.json      register of official sources and whether a program may read them
  updates/latest.json, updates/log/YYYY-MM-DD.json   result of each check
```

Every file has the same envelope: `schemaVersion`, `kind`, `recordKind` (`official` or `sample`), `updatedAt`,
`records`. Field-by-field description: `data/README.md`. To add an insurer's products, add
`data/products/<company>.json`, `data/historical-products/<company>.json` and `data/clauses/<company>.json`
with `recordKind: "official"`, then run `npm run data:manifest` and `npm run data:validate`.

| Command | What it does |
| --- | --- |
| `npm run data:collect` | Rebuilds `data/companies/official.json` from the open-data CSV. |
| `npm run data:check-sources` | Visits each registered source and writes `data/updates/`. |
| `npm run data:manifest` | Rebuilds `data/manifest.json` and the copy shipped in the app (`public/public-data/`, generated). |
| `npm run data:validate` | Checks format, references, the manifest and the shipped copy. Runs in CI. |
| `npm run data:update` | All four in order. |

### Sources and their limits (checked 2026-12-29)

| Source | Program access | Used for |
| --- | --- | --- |
| 保險公司基本資料 open data (金管會保險局, via 保發中心 open API, Open Government Data License) | Yes | Insurer list |
| 保發中心 保險機構一覽表, 壽險公會, 產險公會 home pages | Yes, change detection only | A changed page is flagged for a person to review |
| 保發中心 保險商品查詢 (insprod.tii.org.tw) | **No: the query needs a CAPTCHA** | Products and clause PDFs must be looked up by a person |
| 金管會, 保險局 websites | **No: they answer 403 to programs** | Manual |
| 保險業公開資訊觀測站 | **No: could not be reached by a program** | Manual |
| Insurers' own websites | Not checked, one by one | Manual until each site's terms are confirmed |

The scripts read public pages with an honest user agent, follow `robots.txt`, and never retry around a refusal,
a login or a CAPTCHA. Those sources are reported as `manual_required`. Product data is never changed
automatically: a changed page is only a prompt for review.

### Weekly update (`.github/workflows/update-public-data.yml`)

Runs every Monday 03:00 Taipei time and on demand (Actions → **Update public data** → Run workflow). It collects
the insurer list, checks the sources, rebuilds the manifest, validates, and commits `data/` if anything changed.
It needs **Settings → Actions → General → Workflow permissions → Read and write**.

### How the app reads it

`src/shared/infrastructure/publicData` loads `manifest.json` from
`https://raw.githubusercontent.com/aaaa65408/INSURE-AI/main/data`, downloads only the files whose hash changed,
and keeps them in the device's IndexedDB. A successful check is reused for 6 hours. Offline, or before the first
check, the app uses the device cache or the copy shipped inside the installer. The repository must be **public**
for the app to read it; with a private repository the app stays on the shipped copy.
個人設定 → 資料來源說明 shows which copy is in use and has 「立即檢查更新」.

## Configuration (`.env`, optional)

Nothing is required. `.env.example` lists the two optional public values:

| Variable | Effect |
| --- | --- |
| `VITE_APP_NAME` | Name shown in the app. Default `INSURE AI`. |
| `VITE_PUBLIC_DATA_URL` | Another address for the public data folder, or `off` to use only the shipped copy. |

The GitHub Actions installers need no variables or secrets for the web build.

## Earlier Supabase design (reference only)

`backend/api` and `supabase/migrations` are kept unchanged from the earlier design and are not part of phase 1:
do not deploy them, and the app does not call them. `backend/api` still needs `SUPABASE_URL` and
`SUPABASE_ANON_KEY` to start, and its `npm run build` / `npm run lint` fail as they did in the original monorepo.
Any future private feature (accounts, personal policies, real OCR) needs secure private storage and access
control first; that is a separate decision.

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

Accounts, sign-in and cloud sync; real product and clause data; reviewer workbench and role management; signing keys and store listings. 
Never commit secrets.
