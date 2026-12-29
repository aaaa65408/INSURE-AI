-- Sprint 14 revised migration.
-- Reuses Sprint 1's canonical product_versions date/reference fields:
-- sales_from, sales_to, contract_effective_from, contract_effective_to,
-- approval_or_filing_number. Do not create duplicate date/reference columns.

alter table public.insurance_products
  add column if not exists product_family_key text,
  add column if not exists lineage_review_status text not null default 'pending_review'
    check (lineage_review_status in ('pending_review','reviewed','rejected'));

alter table public.product_versions
  add column if not exists publication_date date,
  add column if not exists sales_status text not null default 'unknown'
    check (sales_status in ('open','closed','suspended','withdrawn','unknown')),
  add column if not exists historical_review_status text not null default 'pending_review'
    check (historical_review_status in ('pending_review','reviewed','conflict','rejected'));

create table if not exists public.product_lineage_links (
  id uuid primary key default gen_random_uuid(),
  predecessor_product_id uuid not null references public.insurance_products(id) on delete cascade,
  successor_product_id uuid not null references public.insurance_products(id) on delete cascade,
  relationship text not null check (relationship in ('successor','renamed','replacement','related')),
  rationale text,
  status text not null default 'pending_review'
    check (status in ('pending_review','reviewed','rejected')),
  source_id uuid references public.data_sources(id) on delete set null,
  reviewer_id uuid references auth.users(id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  check (predecessor_product_id <> successor_product_id),
  unique(predecessor_product_id, successor_product_id, relationship)
);

create table if not exists public.product_history_events (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.insurance_products(id) on delete cascade,
  product_version_id uuid references public.product_versions(id) on delete set null,
  event_type text not null check (event_type in (
    'product_launched','sales_closed','sales_suspended','product_withdrawn',
    'wording_published','wording_effective','wording_revised','regulatory_reference_added',
    'successor_announced','other'
  )),
  event_date date,
  description text not null,
  source_id uuid references public.data_sources(id) on delete set null,
  review_status text not null default 'pending_review'
    check (review_status in ('pending_review','reviewed','conflict','rejected')),
  created_at timestamptz not null default now()
);

create table if not exists public.product_history_gaps (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.insurance_products(id) on delete cascade,
  product_version_id uuid references public.product_versions(id) on delete set null,
  field_key text not null,
  gap_status text not null check (gap_status in ('unknown','not_found_after_search','not_applicable','conflicting_sources')),
  search_notes text,
  last_checked_at timestamptz,
  reviewer_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.product_lineage_links enable row level security;
alter table public.product_history_events enable row level security;
alter table public.product_history_gaps enable row level security;
