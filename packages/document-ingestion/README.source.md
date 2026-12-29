# INSURE AI Sprint 13 — Document Ingestion & Quality Control

A modular intake and quality-control foundation for insurance documents.

## Included
- Intake job and document classification contracts
- File validation and checksum interfaces
- Metadata extraction contract
- OCR result normalization and confidence handling
- Duplicate detection by content hash
- Human correction/review workflow model
- Promotion gate: only approved revisions can be published to the knowledge base
- API contracts, migration proposal, tests and governance notes

## Safety and integrity
Original files are immutable. OCR output is a derived revision. A low-confidence or unreviewed result is never treated as verified policy wording. Preserve page references and source provenance. Do not import or redistribute documents without appropriate rights.

## Not included
No production OCR provider, malware scanner, PDF parser, queue provider, storage credentials, real insurer documents, or deployed database is included. Integrate with Sprints 1–12 only after reviewing actual schemas and API contracts.
