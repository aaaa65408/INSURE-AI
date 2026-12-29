# Comparison Model

## Comparison dimensions
Each product version may be mapped to canonical dimensions such as:
- insured event / trigger
- covered diagnosis definition
- covered procedure definition
- benefit type and calculation
- benefit amount / limit
- waiting period
- survival period
- exclusion / limitation
- required evidence
- renewal / age limit
- deductible / copayment
- premium (only with normalized quote assumptions)

## Difference statuses
- `same_on_evidence`: reviewed evidence supports materially equivalent wording for this dimension.
- `different`: reviewed evidence shows a material difference.
- `partial_match`: overlap exists but scope differs.
- `unknown`: evidence is missing or unreviewed.
- `not_applicable`: dimension does not apply to the product.
- `not_comparable`: units, definitions or assumptions cannot be aligned safely.

## Required provenance
Every dimension mapping must retain product ID, product version ID, clause ID, document ID, page number, review status and source reference.

## Historical comparisons
Never compare a current version against an old version without showing the version labels and effective dates. A product's sales period and contract wording effective period are distinct.
