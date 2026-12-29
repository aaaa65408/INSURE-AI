# INSURE AI Sprint 14 — Historical Product Registry

A versioned registry for current and discontinued Taiwan insurance products.

## Included
- Product identity and lineage contracts
- Distinct sales-period, wording-effective-period and publication-date fields
- Product-version timeline and change-event model
- Version resolution by contract/event dates with ambiguity handling
- Historical document/source provenance model
- Data-gap tracking and import contracts
- Proposed Supabase migration, API contract and tests

## Important
No real historical insurer data is bundled. Do not infer missing sales dates, approval numbers or wording effective dates. A discontinued product may still govern an existing policy. A new product edition does not automatically amend an existing contract. All records require source provenance and review.

## Integration
Review the migration against the actual deployed schema before applying. This package is not merged with Sprints 1–13 and has not been deployed or integration-tested.
