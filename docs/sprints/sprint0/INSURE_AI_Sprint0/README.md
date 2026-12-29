# INSURE AI — Sprint 0 Android Foundation

Android-first React + TypeScript + Vite + Capacitor scaffold, following the strict V2 layered/module architecture.

## Requirements
- Node.js 20+
- npm 10+
- Android Studio and a compatible JDK for Android builds

## Start
```bash
npm install
npm run dev
```

## Verify
```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## Generate Android project
```bash
npm run cap:add:android
npm run cap:sync
npm run cap:open:android
```

The Android platform directory is generated locally and is not included in this starter ZIP.

## Current scope
App shell, dashboard placeholder, Error Boundary, auth contracts, catalog domain contracts, timeout helper, unit test setup, lint boundary rules, and CI workflow.

## Not included
No Supabase deployment, real authentication, production data, AI/OCR/claims engine, signing keys, APK, or AAB. Never commit secrets.
