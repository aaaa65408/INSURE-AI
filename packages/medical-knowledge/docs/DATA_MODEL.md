# Medical Knowledge Data Model

## Core concepts
- `medical_code_systems`: identifies a code system, jurisdiction, release/version and validity dates.
- `medical_concepts`: canonical disease or procedure concept, independent of any one code system.
- `medical_concept_names`: preferred names, synonyms, colloquial names and historical names.
- `medical_code_assignments`: assigns one or more codes to a concept under a specific code-system release.
- `medical_policy_mappings`: curated links from medical concepts to policy clauses; links are evidence pointers, not coverage conclusions.
- `medical_source_records`: provenance, licensing/permission state, source URL, attribution and review metadata.

## Why concepts are separate from codes
One concept can have multiple codes across code systems or releases. A code can be revised, retired, split or merged. Names can vary by region and time. Never store a code as the permanent identity of a disease or procedure.

## Mapping rules
- Many-to-many only; do not assume one diagnosis maps to one clause.
- Mapping status: `candidate`, `reviewed`, `rejected`, `retired`.
- Mapping must include rationale and reviewer.
- A reviewed mapping means the relationship was checked; it does not mean a claim is payable.
- Preserve the exact policy version and clause identifier.
