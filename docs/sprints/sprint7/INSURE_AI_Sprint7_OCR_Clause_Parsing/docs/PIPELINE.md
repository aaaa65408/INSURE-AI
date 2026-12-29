# OCR processing pipeline

1. A reviewer creates a processing job for a document.
2. API validates document ownership/status and creates an idempotent ingestion job.
3. Worker claims one queued job with a lease/claim token.
4. Worker downloads the private source file using a server-side, user-scoped or narrowly scoped worker credential.
5. PDF adapter extracts embedded text per page. Pages without usable text are sent to OCR provider.
6. Provider output is normalized to page number, text, confidence [0,1], language and provider metadata.
7. A new OCR revision is created; prior revisions are not overwritten.
8. Page text is stored with the revision and source page number.
9. Clause parser emits candidates with page anchors and parser version.
10. Candidate clauses are inserted as `is_verified=false`.
11. Reviewer compares each candidate against the original PDF and verifies/corrects it.
12. Job becomes succeeded only after all page and clause writes are committed.

## Suggested thresholds (configurable)
- Page confidence >= 0.90: can enter normal review queue.
- 0.70–0.899: flag for careful review.
- < 0.70 or empty page: manual transcription/quality review required.
- Never auto-set a clause to verified based only on OCR confidence.

## Idempotency and retries
- Each processing request includes a unique idempotency key.
- A worker must not process the same active revision twice.
- Retry transient network/provider errors with bounded exponential backoff.
- Do not retry permanent unsupported/corrupt/encrypted PDF errors indefinitely.
- Store only safe error codes in ingestion_jobs.error_message_safe.
