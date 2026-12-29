# Search Governance and Safety

- Never remove source provenance from a result.
- Never treat OCR confidence or semantic similarity as human verification.
- Unverified clauses are excluded from agent-facing retrieval.
- Historical versions must be selected by explicit dates and product/version metadata.
- If date applicability is unclear, return a warning and ask for missing facts.
- Do not expose internal reviewer notes to ordinary agent accounts.
- Search logs must avoid storing full medical narratives unless there is a documented lawful need and retention policy.
- Apply rate limits, input length limits, pagination and cancellation.
- Search snippets should be minimal and respect source licensing/redistribution permissions.
- Search output is not a coverage decision and must not promise claim payment.
