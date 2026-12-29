-- Sprint 12: saved comparison sessions and selected product versions.
-- Review against deployed schema; apply in a disposable Supabase project first.
create table if not exists public.product_comparison_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  title text,
  comparison_context text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.product_comparison_items (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.product_comparison_sessions(id) on delete cascade,
  product_id uuid not null references public.insurance_products(id) on delete restrict,
  product_version_id uuid not null references public.product_versions(id) on delete restrict,
  display_order integer not null default 0,
  unique(session_id, product_version_id)
);

create table if not exists public.product_comparison_results (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.product_comparison_sessions(id) on delete cascade,
  dimension_key text not null,
  result jsonb not null,
  engine_version text not null,
  created_at timestamptz not null default now(),
  unique(session_id, dimension_key)
);

alter table public.product_comparison_sessions enable row level security;
alter table public.product_comparison_items enable row level security;
alter table public.product_comparison_results enable row level security;

create policy "comparison_sessions_select_own" on public.product_comparison_sessions
  for select to authenticated using (owner_user_id = auth.uid());
create policy "comparison_sessions_insert_own" on public.product_comparison_sessions
  for insert to authenticated with check (owner_user_id = auth.uid());
create policy "comparison_sessions_update_own" on public.product_comparison_sessions
  for update to authenticated using (owner_user_id = auth.uid()) with check (owner_user_id = auth.uid());

create policy "comparison_items_select_own" on public.product_comparison_items
  for select to authenticated using (
    exists (select 1 from public.product_comparison_sessions s
      where s.id = session_id and s.owner_user_id = auth.uid())
  );
create policy "comparison_results_select_own" on public.product_comparison_results
  for select to authenticated using (
    exists (select 1 from public.product_comparison_sessions s
      where s.id = session_id and s.owner_user_id = auth.uid())
  );

-- Inserts/updates to generated results are reserved for the authenticated backend workflow.
