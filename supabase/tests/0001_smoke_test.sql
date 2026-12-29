do $$ declare t text; begin
 foreach t in array array['profiles','user_roles','data_sources','insurance_companies','insurance_categories','insurance_products','product_versions','product_documents','document_pages','policy_clauses','product_benefits','product_exclusions','laws','law_versions','law_articles','medical_codes','surgery_codes','claim_rules','ingestion_jobs','bookmarks','search_history','audit_logs']
 loop
   if to_regclass(format('public.%I',t)) is null then raise exception 'Missing table %',t; end if;
   if not (select c.relrowsecurity from pg_class c where c.oid=to_regclass(format('public.%I',t))) then raise exception 'RLS disabled: %',t; end if;
 end loop;
 if not exists(select 1 from public.insurance_categories where category_code='HEALTH_MEDICAL') then raise exception 'Seed data missing'; end if;
end $$;
select 'INSURE AI Sprint 1 schema smoke test passed' as result;
