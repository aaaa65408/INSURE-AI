# INSURE AI Sprint 12 — Cross-Company Product Comparison

A modular comparison foundation for current and historical insurance products.

## Included
- Canonical coverage dimensions and comparison models
- Product/version selection contracts
- Clause-to-dimension evidence mapping
- Side-by-side difference classification
- Non-comparable / missing-evidence handling
- Historical version metadata preservation
- Saved comparison session schema
- API contract and deterministic tests

## Safety
A shared coverage label does not mean two products provide equivalent coverage. Comparisons must be grounded in reviewed clauses, exact product versions, effective dates and source citations. Premiums are not compared unless payment mode, age, underwriting assumptions, riders and quote date are normalized.

## Not included
No real insurer product catalogue, premium quotes, comparison UI, production database connection, or automatic policy interpretation is included. This package must be integrated and tested with Sprints 1–11.
