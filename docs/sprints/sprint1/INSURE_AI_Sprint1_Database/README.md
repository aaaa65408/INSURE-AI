# INSURE AI Sprint 1 — Database Foundation

Supabase PostgreSQL migration package following the strict V2 modular architecture.

## Included
- Core schema for companies, categories, products and historical versions
- Data source provenance and copyright permission tracking
- Private policy document metadata, OCR pages and clause records
- Benefits, exclusions and claim rule reference records
- Law versions, medical codes and surgery codes
- User roles, profiles, bookmarks, search history and audit logs
- Row Level Security and private Storage bucket scaffold
- Taiwan insurance category seed data and smoke test

## Run
In a disposable Supabase development project, execute the migration, seed and smoke test in that order. Then complete `docs/VALIDATION.md`.

## Not yet done
This migration has not been run against your Supabase project. No real insurer/product data has been imported. No AI, OCR, vector embeddings, worker or production deployment is included.

Do not use production until migration review and multi-user RLS tests pass. Never expose the service-role key in the Android client.
