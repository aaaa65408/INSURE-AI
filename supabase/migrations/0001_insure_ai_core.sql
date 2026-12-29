begin;
create extension if not exists pgcrypto;
create extension if not exists pg_trgm;

do $$ begin create type public.app_role as enum ('agent','reviewer','admin');
exception when duplicate_object then null; end $$;
do $$ begin create type public.product_status as enum ('active','discontinued','withdrawn','unknown');
exception when duplicate_object then null; end $$;
do $$ begin create type public.document_status as enum ('pending','processing','ready','failed','restricted');
exception when duplicate_object then null; end $$;
do $$ begin create type public.ingestion_status as enum ('queued','running','succeeded','failed','cancelled');
exception when duplicate_object then null; end $$;
do $$ begin create type public.source_permission_status as enum ('unknown','metadata_only','link_only','excerpt_allowed','redistribution_allowed','prohibited');
exception when duplicate_object then null; end $$;

create schema if not exists app_private;

create table public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 display_name text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.user_roles (
 user_id uuid not null references auth.users(id) on delete cascade,
 role public.app_role not null default 'agent',
 granted_by uuid references auth.users(id) on delete set null,
 granted_at timestamptz not null default now(),
 primary key(user_id,role)
);

create or replace function app_private.is_staff()
returns boolean language sql stable security definer set search_path=''
as $$
 select exists(select 1 from public.user_roles
 where user_id=(select auth.uid()) and role in ('reviewer'::public.app_role,'admin'::public.app_role));
$$;
create or replace function app_private.is_admin()
returns boolean language sql stable security definer set search_path=''
as $$
 select exists(select 1 from public.user_roles
 where user_id=(select auth.uid()) and role='admin'::public.app_role);
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path=''
as $$
begin
 insert into public.profiles(id,display_name)
 values(new.id,nullif(new.raw_user_meta_data->>'display_name','')) on conflict do nothing;
 insert into public.user_roles(user_id,role)
 values(new.id,'agent'::public.app_role) on conflict do nothing;
 return new;
end;
$$;
drop trigger if exists on_auth_user_created_insure_ai on auth.users;
create trigger on_auth_user_created_insure_ai after insert on auth.users
for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger language plpgsql set search_path=''
as $$ begin new.updated_at=now(); return new; end $$;
create trigger profiles_updated_at before update on public.profiles
for each row execute procedure public.set_updated_at();

create table public.data_sources (
 id uuid primary key default gen_random_uuid(),
 source_name text not null,
 publisher text,
 source_url text not null unique,
 access_method text not null default 'manual',
 permission_status public.source_permission_status not null default 'unknown',
 terms_url text,
 attribution_requirement text,
 last_rights_review_at timestamptz,
 last_checked_at timestamptz,
 notes text,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.insurance_companies (
 id uuid primary key default gen_random_uuid(),
 company_code text unique,
 company_name text not null unique,
 company_type text not null default 'insurer',
 official_website text,
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create table public.insurance_categories (
 id uuid primary key default gen_random_uuid(),
 category_code text not null unique,
 category_name text not null,
 parent_id uuid references public.insurance_categories(id) on delete restrict,
 insurance_line text not null check(insurance_line in ('life','non_life','health','other')),
 sort_order int not null default 0,
 is_active boolean not null default true,
 created_at timestamptz not null default now()
);
create table public.insurance_products (
 id uuid primary key default gen_random_uuid(),
 company_id uuid not null references public.insurance_companies(id) on delete restrict,
 category_id uuid not null references public.insurance_categories(id) on delete restrict,
 product_name text not null,
 product_code text,
 status public.product_status not null default 'unknown',
 first_market_date date,
 last_market_date date,
 source_id uuid references public.data_sources(id) on delete set null,
 source_reference text,
 is_verified boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(company_id,product_code),
 check(last_market_date is null or first_market_date is null or last_market_date>=first_market_date)
);
create index insurance_products_company_idx on public.insurance_products(company_id);
create index insurance_products_category_idx on public.insurance_products(category_id);
create index insurance_products_status_idx on public.insurance_products(status);
create index insurance_products_name_idx on public.insurance_products using gin(product_name gin_trgm_ops);

create table public.product_versions (
 id uuid primary key default gen_random_uuid(),
 product_id uuid not null references public.insurance_products(id) on delete cascade,
 version_label text not null,
 approval_or_filing_number text,
 contract_effective_from date,
 contract_effective_to date,
 sales_from date,
 sales_to date,
 wording_hash text,
 is_currently_offered boolean not null default false,
 is_verified boolean not null default false,
 verification_notes text,
 source_id uuid references public.data_sources(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now(),
 unique(product_id,version_label),
 check(contract_effective_to is null or contract_effective_from is null or contract_effective_to>=contract_effective_from),
 check(sales_to is null or sales_from is null or sales_to>=sales_from)
);
create index product_versions_product_idx on public.product_versions(product_id);
create index product_versions_dates_idx on public.product_versions(contract_effective_from,contract_effective_to);

create table public.product_documents (
 id uuid primary key default gen_random_uuid(),
 product_version_id uuid not null references public.product_versions(id) on delete cascade,
 source_id uuid references public.data_sources(id) on delete set null,
 document_title text not null,
 document_type text not null,
 storage_bucket text not null default 'policy-documents',
 storage_path text,
 original_url text,
 mime_type text,
 file_size_bytes bigint check(file_size_bytes is null or file_size_bytes>=0),
 sha256_hash text,
 status public.document_status not null default 'pending',
 page_count int check(page_count is null or page_count>=0),
 ocr_language text,
 ocr_completed_at timestamptz,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create unique index product_documents_hash_idx on public.product_documents(sha256_hash) where sha256_hash is not null;
create table public.document_pages (
 id uuid primary key default gen_random_uuid(),
 document_id uuid not null references public.product_documents(id) on delete cascade,
 page_number int not null check(page_number>0),
 extracted_text text,
 extraction_confidence numeric(5,4) check(extraction_confidence is null or extraction_confidence between 0 and 1),
 created_at timestamptz not null default now(),
 unique(document_id,page_number)
);
create table public.policy_clauses (
 id uuid primary key default gen_random_uuid(),
 product_version_id uuid not null references public.product_versions(id) on delete cascade,
 document_id uuid references public.product_documents(id) on delete set null,
 page_id uuid references public.document_pages(id) on delete set null,
 clause_code text,
 clause_title text,
 clause_text text not null,
 clause_type text not null default 'general',
 source_page_number int,
 sequence_number int not null default 0,
 parser_version text,
 is_verified boolean not null default false,
 verified_by uuid references auth.users(id) on delete set null,
 verified_at timestamptz,
 created_at timestamptz not null default now()
);
create index policy_clauses_version_idx on public.policy_clauses(product_version_id);
create table public.product_benefits (
 id uuid primary key default gen_random_uuid(),
 product_version_id uuid not null references public.product_versions(id) on delete cascade,
 benefit_name text not null,
 benefit_description text,
 benefit_limit numeric(16,2),
 currency_code char(3) not null default 'TWD',
 waiting_period_days int check(waiting_period_days is null or waiting_period_days>=0),
 source_clause_id uuid references public.policy_clauses(id) on delete set null,
 is_verified boolean not null default false,
 created_at timestamptz not null default now()
);
create table public.product_exclusions (
 id uuid primary key default gen_random_uuid(),
 product_version_id uuid not null references public.product_versions(id) on delete cascade,
 exclusion_name text not null,
 exclusion_description text,
 source_clause_id uuid references public.policy_clauses(id) on delete set null,
 is_verified boolean not null default false,
 created_at timestamptz not null default now()
);

create table public.laws (
 id uuid primary key default gen_random_uuid(),
 law_code text unique,
 law_name text not null,
 issuing_authority text,
 official_url text,
 created_at timestamptz not null default now()
);
create table public.law_versions (
 id uuid primary key default gen_random_uuid(),
 law_id uuid not null references public.laws(id) on delete cascade,
 version_label text not null,
 effective_from date,
 effective_to date,
 promulgated_at date,
 source_id uuid references public.data_sources(id) on delete set null,
 document_url text,
 is_verified boolean not null default false,
 created_at timestamptz not null default now(),
 unique(law_id,version_label),
 check(effective_to is null or effective_from is null or effective_to>=effective_from)
);
create table public.law_articles (
 id uuid primary key default gen_random_uuid(),
 law_version_id uuid not null references public.law_versions(id) on delete cascade,
 article_number text not null,
 article_title text,
 article_text text not null,
 sequence_number int not null default 0,
 created_at timestamptz not null default now(),
 unique(law_version_id,article_number)
);
create table public.medical_codes (
 id uuid primary key default gen_random_uuid(),
 code_system text not null,
 code text not null,
 code_version text,
 term_zh text,
 term_en text,
 parent_code text,
 source_url text,
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 unique(code_system,code,code_version)
);
create table public.surgery_codes (
 id uuid primary key default gen_random_uuid(),
 code_system text not null,
 code text not null,
 code_version text,
 procedure_name_zh text,
 procedure_name_en text,
 procedure_description text,
 source_url text,
 is_active boolean not null default true,
 created_at timestamptz not null default now(),
 unique(code_system,code,code_version)
);
create table public.claim_rules (
 id uuid primary key default gen_random_uuid(),
 product_version_id uuid not null references public.product_versions(id) on delete cascade,
 rule_name text not null,
 rule_type text not null,
 rule_summary text not null,
 conditions_json jsonb not null default '{}'::jsonb,
 related_medical_code_id uuid references public.medical_codes(id) on delete set null,
 related_surgery_code_id uuid references public.surgery_codes(id) on delete set null,
 source_clause_id uuid references public.policy_clauses(id) on delete set null,
 confidence numeric(5,4) check(confidence is null or confidence between 0 and 1),
 review_status text not null default 'unreviewed' check(review_status in ('unreviewed','needs_review','verified','rejected')),
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index claim_rules_conditions_idx on public.claim_rules using gin(conditions_json);

create table public.ingestion_jobs (
 id uuid primary key default gen_random_uuid(),
 job_type text not null,
 status public.ingestion_status not null default 'queued',
 idempotency_key text unique,
 input_payload jsonb not null default '{}'::jsonb,
 result_payload jsonb,
 error_code text,
 error_message_safe text,
 attempts int not null default 0 check(attempts>=0),
 max_attempts int not null default 3 check(max_attempts>0),
 scheduled_at timestamptz not null default now(),
 started_at timestamptz,
 finished_at timestamptz,
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index ingestion_jobs_queue_idx on public.ingestion_jobs(status,scheduled_at) where status in ('queued','failed');

create table public.bookmarks (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 entity_type text not null check(entity_type in ('product','product_version','clause','law','medical_code','surgery_code')),
 entity_id uuid not null,
 note text,
 created_at timestamptz not null default now(),
 unique(user_id,entity_type,entity_id)
);
create table public.search_history (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 search_type text not null,
 query_text text not null,
 filters_json jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);
create table public.audit_logs (
 id bigint generated always as identity primary key,
 actor_user_id uuid references auth.users(id) on delete set null,
 action text not null,
 entity_type text not null,
 entity_id text,
 metadata_safe jsonb not null default '{}'::jsonb,
 created_at timestamptz not null default now()
);

-- RLS enabled on all exposed tables.
do $$ declare t text; begin
 foreach t in array array['profiles','user_roles','data_sources','insurance_companies','insurance_categories','insurance_products','product_versions','product_documents','document_pages','policy_clauses','product_benefits','product_exclusions','laws','law_versions','law_articles','medical_codes','surgery_codes','claim_rules','ingestion_jobs','bookmarks','search_history','audit_logs']
 loop execute format('alter table public.%I enable row level security',t); end loop;
end $$;

create policy profile_select_self on public.profiles for select to authenticated using(id=(select auth.uid()));
create policy profile_update_self on public.profiles for update to authenticated using(id=(select auth.uid())) with check(id=(select auth.uid()));
revoke update on public.profiles from authenticated;
grant update(display_name) on public.profiles to authenticated;

create policy roles_select_self on public.user_roles for select to authenticated using(user_id=(select auth.uid()) or app_private.is_admin());
create policy roles_admin_manage on public.user_roles for all to authenticated using(app_private.is_admin()) with check(app_private.is_admin());

create policy companies_read on public.insurance_companies for select to authenticated using(true);
create policy categories_read on public.insurance_categories for select to authenticated using(true);
create policy sources_read on public.data_sources for select to authenticated using(true);
create policy sources_staff_manage on public.data_sources for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());

create policy products_read_verified on public.insurance_products for select to authenticated using(is_verified or app_private.is_staff());
create policy products_staff_manage on public.insurance_products for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());
create policy versions_read_verified on public.product_versions for select to authenticated using(is_verified or app_private.is_staff());
create policy versions_staff_manage on public.product_versions for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());

create policy documents_staff_only on public.product_documents for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());
create policy pages_staff_only on public.document_pages for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());
create policy clauses_staff_only on public.policy_clauses for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());
create policy benefits_staff_only on public.product_benefits for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());
create policy exclusions_staff_only on public.product_exclusions for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());

create policy laws_read on public.laws for select to authenticated using(true);
create policy laws_staff_manage on public.laws for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());
create policy law_versions_read on public.law_versions for select to authenticated using(true);
create policy law_versions_staff_manage on public.law_versions for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());
create policy law_articles_read on public.law_articles for select to authenticated using(true);
create policy law_articles_staff_manage on public.law_articles for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());
create policy medical_codes_read on public.medical_codes for select to authenticated using(true);
create policy medical_codes_staff_manage on public.medical_codes for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());
create policy surgery_codes_read on public.surgery_codes for select to authenticated using(true);
create policy surgery_codes_staff_manage on public.surgery_codes for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());
create policy claim_rules_read_verified on public.claim_rules for select to authenticated using(review_status='verified' or app_private.is_staff());
create policy claim_rules_staff_manage on public.claim_rules for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());

create policy bookmarks_self on public.bookmarks for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy history_self on public.search_history for all to authenticated using(user_id=(select auth.uid())) with check(user_id=(select auth.uid()));
create policy jobs_staff_only on public.ingestion_jobs for all to authenticated using(app_private.is_staff()) with check(app_private.is_staff());
create policy audit_admin_read on public.audit_logs for select to authenticated using(app_private.is_admin());

grant usage on schema public to authenticated;
grant select on public.insurance_companies,public.insurance_categories,public.data_sources,public.insurance_products,public.product_versions,public.laws,public.law_versions,public.law_articles,public.medical_codes,public.surgery_codes,public.claim_rules to authenticated;
grant select,insert,update,delete on public.bookmarks,public.search_history to authenticated;
grant select on public.profiles,public.user_roles to authenticated;

insert into storage.buckets(id,name,public) values('policy-documents','policy-documents',false)
on conflict(id) do update set public=false;
create policy policy_docs_staff_read on storage.objects for select to authenticated using(bucket_id='policy-documents' and app_private.is_staff());
create policy policy_docs_staff_insert on storage.objects for insert to authenticated with check(bucket_id='policy-documents' and app_private.is_staff());
create policy policy_docs_staff_update on storage.objects for update to authenticated using(bucket_id='policy-documents' and app_private.is_staff()) with check(bucket_id='policy-documents' and app_private.is_staff());
create policy policy_docs_staff_delete on storage.objects for delete to authenticated using(bucket_id='policy-documents' and app_private.is_staff());

commit;
