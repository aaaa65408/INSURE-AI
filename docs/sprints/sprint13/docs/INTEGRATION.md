# Integration Guide

- Reuse Sprint 6 private document storage and signed-upload approach, but verify the exact existing schema first.
- Reuse Sprint 7 OCR job concepts, but do not overwrite its worker or migration files.
- Register routes through the existing backend bootstrap.
- Use an asynchronous queue and idempotency keys for ingestion jobs.
- Implement adapters for malware scanning, SHA-256, PDF parsing, OCR, storage and job persistence.
- Keep publication writes in a narrowly scoped server-side workflow; never expose service-role keys to Android.
- Add RLS tests, upload security tests, duplicate tests, OCR regression corpus tests and publication-gate tests.
