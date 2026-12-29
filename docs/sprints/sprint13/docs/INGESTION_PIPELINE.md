# Document Ingestion Pipeline

1. Receive an upload request and create an intake job.
2. Validate file size, MIME type, extension and upload ownership.
3. Scan the file in an isolated malware-scanning stage before processing.
4. Calculate SHA-256 and detect exact duplicates.
5. Store the original as immutable source evidence.
6. Extract document metadata: company, product, document type, version clues, publication/effective dates and source.
7. Parse PDF text where available; run OCR for image-only pages.
8. Normalize page text while retaining page numbers, OCR engine/version and confidence.
9. Run quality checks: empty pages, low confidence, suspicious character substitutions, missing page sequence and duplicate pages.
10. Human reviewer corrects and approves the revision.
11. Only approved content may be promoted to verified clauses/catalog records.
12. Keep audit history for every change and every publication event.

Long-running parsing, OCR, scanning and indexing must run in background workers, not on the Android UI thread or inside a long synchronous API request.
