# INSURE AI Sprint 10 — Medical Knowledge Foundation

A modular, source-traceable foundation for disease, procedure, synonym and code-system knowledge.

## Scope
- Disease concepts and ICD code assignments
- Procedure concepts and procedure-code assignments
- Synonyms, colloquial names, historical names and language variants
- Versioned code systems
- Many-to-many mappings between medical concepts and policy clauses
- Search-oriented application services and API contracts
- Validation tests and data governance notes

## Not included
No official ICD, Taiwan procedure, NHI, insurer, or commercial policy dataset is bundled. Seed/demo records are intentionally omitted to avoid presenting fabricated mappings as authoritative. No diagnosis, treatment recommendation, or claim decision is produced.

## Integration
Review the migration against the actual Sprint 1 schema before applying. Register the module in the existing backend; do not replace the application bootstrap. All imported knowledge must include source, jurisdiction, code-system version, effective dates and review status.
