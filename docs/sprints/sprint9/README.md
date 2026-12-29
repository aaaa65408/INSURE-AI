# INSURE AI Sprint 9 — Search Engine Foundation

This package adds a modular hybrid-search foundation for historical insurance policy knowledge.

## Included
- Search contracts and normalized query model
- Query normalization and synonym expansion
- Full-text / exact-term retrieval ports
- Semantic retrieval port (adapter only; no embedding provider assumed)
- Historical product-version filtering
- Evidence scoring and deterministic ranking
- Citation-preserving result model
- API route contract and request validation
- Unit tests using in-memory fakes
- Integration notes for Sprints 1–8

## Important limitations
This is a starter package, not a deployed search service. It contains no insurer corpus, no production index, no embedding model, and no live database connection. The SQL migration is a proposed migration and must be reviewed and tested in a disposable Supabase project before use.

Search results are discovery aids. They do not establish coverage or guarantee claim payment. Only verified source material should be used for user-facing policy interpretation.
