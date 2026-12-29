# Integration Guide

- Preserve the existing backend bootstrap and register the claims-analysis module through its public entry point.
- Use user-scoped access for agent-visible case data and verified policy evidence.
- Use server-side worker credentials only for narrowly scoped ingestion/review tasks; never expose service-role secrets to Android.
- Reuse Sprint 8 citations and Sprint 9 ranked evidence rather than constructing citations from guessed IDs.
- Reuse Sprint 10 medical concepts only with their source and review status.
- Apply migration only after comparing against the actual deployed schema in a disposable environment.
- Add contract, RLS, date-version, exclusion, missing-evidence and regression tests before enabling real cases.
