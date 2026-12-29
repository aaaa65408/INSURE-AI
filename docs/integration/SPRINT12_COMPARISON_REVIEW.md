# Sprint 12 Comparison Logic — Required Correction

The current implementation ranks all evidence rows together. It can produce a comparison status from an incomplete subset of selected products. It also declares `partial_match` but never calculates it, and returns placeholder product names in the top-level result.

Before release:
1. Group evidence by dimension and selected `productVersionId`.
2. Require every selected product version to have at least one reviewed evidence mapping.
3. If any selected product is missing evidence, the overall dimension status must be `unknown`.
4. If any product has multiple conflicting normalized values for one dimension, return `unknown` or `requires_review`; do not arbitrarily choose one.
5. Normalize units and comparison basis before comparing numeric values.
6. Only compute `partial_match` when the data model explicitly captures comparable scope components (for example, a set of covered events with reviewed definitions). Do not infer partial overlap from text similarity.
7. Populate product names and version labels from the repository, never hardcoded placeholders.
8. Premium must remain `not_comparable` unless quote assumptions are normalized.

The current equality classifier is acceptable only as a narrow test helper, not as a complete product comparison engine.
