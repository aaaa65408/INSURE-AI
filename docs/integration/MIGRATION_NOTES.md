# Database migration notes

Active migration sequence:
1. `0001_insure_ai_core.sql` — Sprint 1
2. `0002_document_access_grants.sql` — Sprint 6
3. `0003_ocr_clause_processing.sql` — Sprint 7 corrected grant statement newline
4. `0004_medical_knowledge.sql` — Sprint 10
5. `0005_claim_analysis.sql` — Sprint 11
6. `0006_product_comparisons.sql` — Sprint 12
7. `0008_historical_product_registry_revised.sql` — Sprint 14 revised to reuse Sprint 1 date/filing columns

Sprint 13's `0007_document_ingestion_review.sql` is deliberately not installed. It creates parallel job/revision/page tables duplicating the established Sprint 1/7 model. Reconcile the data model before adding a replacement migration.

The Sprint 15 `0009_access_policies_and_grants.sql` remains under `docs/integration/drafts/`; it is a draft and must be reviewed against the final schema and Supabase privileges before use.
