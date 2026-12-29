# Safety and Privacy

- Claim records may contain sensitive health and identity information.
- Collect only facts needed for the requested analysis; minimize retention and access.
- Do not send unnecessary identifiers or full medical documents to external LLM providers.
- Redact direct identifiers before model processing where feasible.
- Log decision traces and source IDs, not raw medical narratives by default.
- Enforce tenant/user authorization and audit access to claim records.
- Show uncertainty and missing evidence prominently.
- Never present a probability or confidence score as an insurer approval probability unless validated data and methodology exist.
- Human review is required for unresolved conflicts, unclear contract wording, missing version dates or high-impact conclusions.
