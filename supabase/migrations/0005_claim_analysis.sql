-- Sprint 11: claim analysis case and trace records.
-- Review against the deployed schema; apply in a disposable project first.
create table if not exists public.claim_analysis_cases (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  product_id uuid references public.insurance_products(id) on delete set null,
  product_version_id uuid references public.product_versions(id) on delete set null,
  contract_start_date date,
  event_date date,
  claim_type text,
  case_status text not null default 'draft'
    check (case_status in ('draft','analyzing','needs_information','ready_for_review','reviewed','archived')),
  facts jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.claim_analysis_runs (
  id uuid primary key default gen_random_uuid(),
  case_id uuid not null references public.claim_analysis_cases(id) on delete cascade,
  engine_version text not null,
  prompt_version text,
  result_status text not null
    check (result_status in ('potentially_eligible','not_eligible_on_known_facts','insufficient_information','requires_human_review')),
  summary text not null,
  limitations jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.claim_condition_results (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.claim_analysis_runs(id) on delete cascade,
  condition_key text not null,
  condition_type text not null,
  outcome text not null
    check (outcome in ('potentially_satisfied','not_satisfied','unknown','not_applicable')),
  explanation text not null,
  evidence jsonb not null default '[]'::jsonb,
  missing_facts jsonb not null default '[]'::jsonb,
  unique(run_id, condition_key)
);

create table if not exists public.claim_required_documents (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.claim_analysis_runs(id) on delete cascade,
  document_type text not null,
  reason text not null,
  status text not null default 'requested'
    check (status in ('requested','provided','not_applicable','reviewed')),
  created_at timestamptz not null default now()
);

create table if not exists public.claim_human_reviews (
  id uuid primary key default gen_random_uuid(),
  run_id uuid not null references public.claim_analysis_runs(id) on delete cascade,
  reviewer_id uuid references auth.users(id) on delete set null,
  review_status text not null check (review_status in ('pending','accepted','modified','rejected')),
  notes text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.claim_analysis_cases enable row level security;
alter table public.claim_analysis_runs enable row level security;
alter table public.claim_condition_results enable row level security;
alter table public.claim_required_documents enable row level security;
alter table public.claim_human_reviews enable row level security;

-- Owner-scoped case access. Child records are accessible only through owned cases.
create policy "claim_cases_select_own" on public.claim_analysis_cases
  for select to authenticated using (owner_user_id = auth.uid());
create policy "claim_cases_insert_own" on public.claim_analysis_cases
  for insert to authenticated with check (owner_user_id = auth.uid());
create policy "claim_cases_update_own" on public.claim_analysis_cases
  for update to authenticated using (owner_user_id = auth.uid()) with check (owner_user_id = auth.uid());

create policy "claim_runs_select_own" on public.claim_analysis_runs
  for select to authenticated using (
    exists (select 1 from public.claim_analysis_cases c where c.id = case_id and c.owner_user_id = auth.uid())
  );
create policy "claim_conditions_select_own" on public.claim_condition_results
  for select to authenticated using (
    exists (select 1 from public.claim_analysis_runs r join public.claim_analysis_cases c on c.id = r.case_id
      where r.id = run_id and c.owner_user_id = auth.uid())
  );
create policy "claim_docs_select_own" on public.claim_required_documents
  for select to authenticated using (
    exists (select 1 from public.claim_analysis_runs r join public.claim_analysis_cases c on c.id = r.case_id
      where r.id = run_id and c.owner_user_id = auth.uid())
  );
create policy "claim_reviews_select_own" on public.claim_human_reviews
  for select to authenticated using (
    exists (select 1 from public.claim_analysis_runs r join public.claim_analysis_cases c on c.id = r.case_id
      where r.id = run_id and c.owner_user_id = auth.uid())
  );

-- Writes to runs/results/reviews are intentionally reserved for backend workflows.
