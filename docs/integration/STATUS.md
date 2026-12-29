# Integration status — v1

## Included and assembled
- Android app foundation (Sprint 0).
- Fastify API base, Supabase auth/client integration, role-aware auth routes (Sprints 2–4).
- Product catalog read module (Sprint 5).
- Document management routes and repository module (Sprint 6).
- OCR job route and processing ports/worker placeholder (Sprint 7).
- AI policy Q&A module source (Sprint 8), intentionally not exposed over HTTP until production retrieval/LLM adapters are configured.
- Search, medical knowledge, claims analysis, comparison, ingestion review, and historical registry source modules in separate packages (Sprints 9–14).
- Ordered SQL migration directory with known corrections applied.

## Registered API routes
- Health check.
- Catalog search and verified catalog read endpoints.
- Authentication/profile endpoints.
- Document upload-session, completion, metadata, download URL, and page endpoints.
- OCR job creation endpoint.

## Not yet production-wired
- AI policy Q&A: requires real historical-version resolver, verified-clause retrieval, provider adapter, rate limits, monitoring, and safety evaluation.
- Search engine: no production Chinese tokenizer/full-text/semantic repository adapter.
- Medical knowledge: no licensed/official data import or repository adapter.
- Claims analysis: evaluator is a prototype; waiting periods, limits, exclusions, date arithmetic, ALL/ANY logic, and clause relationships need formal rule engine and review.
- Product comparison: requires completeness checks for all selected versions and verified evidence; partial_match behavior remains unfinished.
- Document ingestion: its Sprint 13 parallel schema migration is excluded pending consolidation with `ingestion_jobs`, `ocr_revisions`, and `document_pages`.
- Worker queue, actual OCR/PDF extraction, malware scan, file-byte validation, embedding generation, and external LLM provider are not deployed.

## Validation limits
No npm install, TypeScript build, lint, unit test suite, Supabase migration execution, RLS account test, Android build, emulator test, or physical-device test was performed during packaging. Treat this as a structured integration baseline, not a verified build.
