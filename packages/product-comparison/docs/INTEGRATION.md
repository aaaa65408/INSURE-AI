# Integration Guide

1. Add comparison routes through the existing backend bootstrap; do not replace earlier app wiring.
2. Reuse verified policy clauses from Sprints 5–8 and search/evidence structures from Sprint 9.
3. Use reviewed medical mappings from Sprint 10 only where a medical dimension is relevant.
4. Do not convert Sprint 11 claim-analysis outcomes into generic product ratings.
5. Apply migration only after schema review in a disposable Supabase project.
6. Ensure user-scoped RLS for saved comparisons.
7. Comparison reads must obey source permissions and avoid displaying restricted document text.
8. Add regression fixtures for same, different, partial, unknown and non-comparable dimensions.
