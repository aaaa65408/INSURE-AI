# INSURE AI — Android client

React 19 + TypeScript + Vite + Capacitor 7, following `docs/ARCHITECTURE_RULES.md`
(Presentation → Application → Domain, Data → Domain contracts, features exposed only through `index.ts`).
This folder is `apps/android-client` of the INSURE AI monorepo.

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

## Android

```bash
npm run cap:add:android   # once; the android/ folder is generated locally
npm run cap:sync
npm run cap:open:android
```

The hardware back key steps back through history (sheets and drawers are history entries, so they close first)
and leaves the app only from the first screen. Safe-area insets are applied to the top bar, bottom navigation and sheets.

## Configuration (`.env`, public values only)

| Variable | Effect when set |
| --- | --- |
| `VITE_API_BASE_URL` | Product catalogue, profile (`/api/v1/auth/me`), documents and OCR use the API. |
| `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` | Real sign-in and signed file uploads. |

With nothing set the app runs in demo mode: demo sign-in (any e-mail, 6+ characters), sample data with fictional
insurers, everything stored on the device. Screens that use sample data say so.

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
| `/sign-in` | 登入（過期提示、登入後回原頁） | Supabase Auth / demo |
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

Reviewer workbench and role management; Android launcher icons (a 1024 px source of the app icon is needed);
signing keys, APK or AAB. No backend, Supabase migration or `packages/*` change belongs in this folder.
Never commit secrets.
