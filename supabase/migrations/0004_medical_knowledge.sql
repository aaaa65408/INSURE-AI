-- Sprint 10: versioned medical knowledge.
-- Review and test in a disposable Supabase project before applying.
create table if not exists public.medical_code_systems (
  id uuid primary key default gen_random_uuid(),
  system_key text not null,
  system_name text not null,
  jurisdiction text not null,
  language text not null default 'zh-TW',
  release_label text not null,
  published_at date,
  effective_from date,
  effective_to date,
  source_record_id uuid,
  status text not null default 'pending_review'
    check (status in ('pending_review','reviewed','retired')),
  created_at timestamptz not null default now(),
  unique(system_key, jurisdiction, release_label)
);

create table if not exists public.medical_concepts (
  id uuid primary key default gen_random_uuid(),
  concept_type text not null check (concept_type in ('disease','procedure','finding','other')),
  canonical_name text not null,
  description text,
  status text not null default 'pending_review'
    check (status in ('pending_review','reviewed','retired')),
  created_at timestamptz not null default now()
);

create table if not exists public.medical_concept_names (
  id uuid primary key default gen_random_uuid(),
  concept_id uuid not null references public.medical_concepts(id) on delete cascade,
  name text not null,
  name_type text not null check (name_type in ('preferred','synonym','colloquial','historical','abbreviation','english')),
  language text not null default 'zh-TW',
  source_record_id uuid,
  status text not null default 'pending_review'
    check (status in ('pending_review','reviewed','rejected')),
  created_at timestamptz not null default now()
);
create index if not exists idx_medical_names_name on public.medical_concept_names using gin (to_tsvector('simple', name));
create index if not exists idx_medical_names_concept on public.medical_concept_names(concept_id);

create table if not exists public.medical_code_assignments (
  id uuid primary key default gen_random_uuid(),
  concept_id uuid not null references public.medical_concepts(id) on delete cascade,
  code_system_id uuid not null references public.medical_code_systems(id) on delete restrict,
  code text not null,
  display_name text not null,
  inclusion_note text,
  exclusion_note text,
  effective_from date,
  effective_to date,
  status text not null default 'pending_review'
    check (status in ('pending_review','reviewed','retired')),
  source_record_id uuid,
  created_at timestamptz not null default now(),
  unique(code_system_id, code, concept_id)
);
create index if not exists idx_medical_codes_code on public.medical_code_assignments(code);
create index if not exists idx_medical_codes_concept on public.medical_code_assignments(concept_id);

create table if not exists public.medical_source_records (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  source_url text,
  jurisdiction text,
  publisher text,
  accessed_at timestamptz,
  published_at date,
  license_name text,
  permission_status text not null default 'unknown'
    check (permission_status in ('unknown','metadata_only','excerpt_allowed','redistribution_allowed','prohibited')),
  attribution_required boolean not null default true,
  attribution_text text,
  source_checksum text,
  last_reviewed_at timestamptz,
  reviewer_id uuid,
  created_at timestamptz not null default now()
);

alter table public.medical_code_systems
  add constraint fk_medical_code_system_source
  foreign key (source_record_id) references public.medical_source_records(id) on delete set null;
alter table public.medical_concept_names
  add constraint fk_medical_name_source
  foreign key (source_record_id) references public.medical_source_records(id) on delete set null;
alter table public.medical_code_assignments
  add constraint fk_medical_code_source
  foreign key (source_record_id) references public.medical_source_records(id) on delete set null;

create table if not exists public.medical_policy_mappings (
  id uuid primary key default gen_random_uuid(),
  concept_id uuid not null references public.medical_concepts(id) on delete cascade,
  clause_id uuid not null references public.policy_clauses(id) on delete cascade,
  mapping_type text not null check (mapping_type in ('definition_reference','procedure_reference','benefit_reference','exclusion_reference','review_needed')),
  status text not null default 'candidate'
    check (status in ('candidate','reviewed','rejected','retired')),
  rationale text,
  reviewer_id uuid,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  unique(concept_id, clause_id, mapping_type)
);
create index if not exists idx_medical_policy_mapping_concept on public.medical_policy_mappings(concept_id);
create index if not exists idx_medical_policy_mapping_clause on public.medical_policy_mappings(clause_id);

-- Enable RLS. Reads/writes are intentionally not granted here; integrate with the
-- existing staff/reviewer policies and server-side import workflow after review.
alter table public.medical_code_systems enable row level security;
alter table public.medical_concepts enable row level security;
alter table public.medical_concept_names enable row level security;
alter table public.medical_code_assignments enable row level security;
alter table public.medical_source_records enable row level security;
alter table public.medical_policy_mappings enable row level security;
