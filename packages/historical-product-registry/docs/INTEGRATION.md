# Integration Guide

- Integrate with Sprint 5 product and product-version entities; reconcile field names before migration.
- Reuse Sprint 6 document metadata and Sprint 13 ingestion provenance where compatible.
- Reuse Sprint 8/9 source citations and search version filters.
- Do not replace prior migrations or bootstrap files.
- Add a version resolver service behind a domain interface.
- Keep reviewer/admin write workflows server-side and audited.
- Test overlapping effective dates, endorsements, missing dates, product successors and conflicting sources.
