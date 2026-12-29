# Search Design

## Search flow
1. Validate and normalize the user's query.
2. Expand known synonyms and aliases without changing the original query.
3. Apply hard filters: tenant/user visibility, verified status, product, insurer, policy version and relevant dates.
4. Run exact/full-text retrieval.
5. Optionally run semantic retrieval through an adapter.
6. Merge candidates, deduplicate by clause/version, score and rank.
7. Return source evidence with page, article and version identifiers intact.

## Ranking principles
- Exact clause/article identifiers receive a strong boost.
- Exact phrase and token matches outrank broad semantic similarity.
- Semantic score is a supplemental signal, not proof.
- Verified content is mandatory for agent-facing answers.
- Date/version filters are hard constraints, not ranking preferences.
- Unverified OCR candidates must never be silently promoted into verified evidence.

## Historical applicability
The caller must provide contract/event dates when applicable. The search layer filters to candidate versions using explicit effective-date metadata. If dates are missing or version applicability is ambiguous, return that ambiguity instead of guessing.

## Future extensions
- PostgreSQL full-text search and trigram indexes
- pgvector after model and vector dimension are selected
- Reranking service behind a port
- Search analytics with privacy-safe query logging
