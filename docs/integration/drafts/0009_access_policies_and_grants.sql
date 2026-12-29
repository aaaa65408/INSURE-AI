-- Access/grant hardening for Sprint 10–14 tables.
-- Apply only after the corresponding feature migrations and review with the final API access model.
-- Assumes Sprint 1 app_private.is_staff() exists.

-- Medical knowledge: agents read only reviewed concepts/codes/mappings.
grant select on public.medical_code_systems, public.medical_concepts,
  public.medical_concept_names, public.medical_code_assignments,
  public.medical_policy_mappings to authenticated;
grant select, insert, update on public.medical_source_records to authenticated;

drop policy if exists medical_systems_read_reviewed on public.medical_code_systems;
create policy medical_systems_read_reviewed on public.medical_code_systems
  for select to authenticated using (status = 'reviewed' or app_private.is_staff());
drop policy if exists medical_systems_staff_manage on public.medical_code_systems;
create policy medical_systems_staff_manage on public.medical_code_systems
  for all to authenticated using (app_private.is_staff()) with check (app_private.is_staff());

drop policy if exists medical_concepts_read_reviewed on public.medical_concepts;
create policy medical_concepts_read_reviewed on public.medical_concepts
  for select to authenticated using (status = 'reviewed' or app_private.is_staff());
drop policy if exists medical_concepts_staff_manage on public.medical_concepts;
create policy medical_concepts_staff_manage on public.medical_concepts
  for all to authenticated using (app_private.is_staff()) with check (app_private.is_staff());

drop policy if exists medical_names_read_reviewed on public.medical_concept_names;
create policy medical_names_read_reviewed on public.medical_concept_names
  for select to authenticated using (
    status = 'reviewed' and exists (
      select 1 from public.medical_concepts c where c.id = concept_id and c.status = 'reviewed'
    ) or app_private.is_staff()
  );
drop policy if exists medical_names_staff_manage on public.medical_concept_names;
create policy medical_names_staff_manage on public.medical_concept_names
  for all to authenticated using (app_private.is_staff()) with check (app_private.is_staff());

drop policy if exists medical_codes_read_reviewed on public.medical_code_assignments;
create policy medical_codes_read_reviewed on public.medical_code_assignments
  for select to authenticated using (
    status = 'reviewed'
    and exists (select 1 from public.medical_concepts c where c.id = concept_id and c.status = 'reviewed')
    and exists (select 1 from public.medical_code_systems s where s.id = code_system_id and s.status = 'reviewed')
    or app_private.is_staff()
  );
drop policy if exists medical_codes_staff_manage on public.medical_code_assignments;
create policy medical_codes_staff_manage on public.medical_code_assignments
  for all to authenticated using (app_private.is_staff()) with check (app_private.is_staff());

drop policy if exists medical_mappings_read_reviewed on public.medical_policy_mappings;
create policy medical_mappings_read_reviewed on public.medical_policy_mappings
  for select to authenticated using (status = 'reviewed' or app_private.is_staff());
drop policy if exists medical_mappings_staff_manage on public.medical_policy_mappings;
create policy medical_mappings_staff_manage on public.medical_policy_mappings
  for all to authenticated using (app_private.is_staff()) with check (app_private.is_staff());

drop policy if exists medical_sources_staff_manage on public.medical_source_records;
create policy medical_sources_staff_manage on public.medical_source_records
  for all to authenticated using (app_private.is_staff()) with check (app_private.is_staff());

-- Claim cases are owner-scoped; child results are read-only to the owner.
grant select, insert, update on public.claim_analysis_cases to authenticated;
grant select on public.claim_analysis_runs, public.claim_condition_results,
  public.claim_required_documents, public.claim_human_reviews to authenticated;

-- Saved comparison sessions are owner-scoped; generated child records are read-only.
grant select, insert, update on public.product_comparison_sessions to authenticated;
grant select on public.product_comparison_items, public.product_comparison_results to authenticated;

-- Sprint 13 ingestion grants are intentionally omitted here because its
-- parallel job/revision/page tables must be consolidated with Sprint 1/7 first.
-- Add grants to the final canonical ingestion tables after that schema decision.
-- Historical registry: agents can read reviewed lineage/events only.
grant select on public.product_lineage_links, public.product_history_events,
  public.product_history_gaps to authenticated;

drop policy if exists product_lineage_read_reviewed on public.product_lineage_links;
create policy product_lineage_read_reviewed on public.product_lineage_links
  for select to authenticated using (status = 'reviewed' or app_private.is_staff());
drop policy if exists product_lineage_staff_manage on public.product_lineage_links;
create policy product_lineage_staff_manage on public.product_lineage_links
  for all to authenticated using (app_private.is_staff()) with check (app_private.is_staff());

drop policy if exists product_history_events_read_reviewed on public.product_history_events;
create policy product_history_events_read_reviewed on public.product_history_events
  for select to authenticated using (review_status = 'reviewed' or app_private.is_staff());
drop policy if exists product_history_events_staff_manage on public.product_history_events;
create policy product_history_events_staff_manage on public.product_history_events
  for all to authenticated using (app_private.is_staff()) with check (app_private.is_staff());

drop policy if exists product_history_gaps_staff_only on public.product_history_gaps;
create policy product_history_gaps_staff_only on public.product_history_gaps
  for all to authenticated using (app_private.is_staff()) with check (app_private.is_staff());
