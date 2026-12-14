-- Integração máquina de vendas (SuperBroker + SuperAds, mesmo Supabase)
-- Sem credenciais de terceiros: status manual/import. RLS owner-only.
create table if not exists public.integrations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  provider text not null check (provider in ('canal_pro','orulo','orbitare','nonstop','teamer','trisul_vendas','instagram','tiktok','youtube','linkedin','kiwify','superbroker','superads')),
  status text not null default 'manual' check (status in ('connected','manual','pending','blocked','disconnected')),
  handle text, url text, notes text, last_sync_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(owner_id, provider)
);
create table if not exists public.canal_pro_listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  property_id uuid references public.properties(id) on delete set null,
  code text not null, title text, address text, neighborhood text,
  price numeric(14,2), area_m2 numeric(10,2), quality_score numeric(3,1),
  views integer not null default 0, leads integer not null default 0,
  status text not null default 'published' check (status in ('published','processing','unpublished','blocked','sold')),
  destaque boolean not null default false, source text not null default 'manual',
  url text, last_seen_at timestamptz,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(owner_id, code)
);
create table if not exists public.sales_machine_runs (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  run_date date not null default current_date,
  kind text not null default 'morning' check (kind in ('morning','content','manual')),
  summary text, metrics jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.sales_machine_tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  run_id uuid references public.sales_machine_runs(id) on delete set null,
  channel text not null default 'geral', title text not null, detail text,
  status text not null default 'pending' check (status in ('pending','approved','done','blocked','skipped')),
  priority integer not null default 2 check (priority between 1 and 3),
  due_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.social_accounts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  network text not null check (network in ('instagram','tiktok','youtube','linkedin')),
  handle text not null, url text, followers integer, views_30d integer,
  last_sync_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  unique(owner_id, network, handle)
);
create table if not exists public.social_posts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  account_id uuid references public.social_accounts(id) on delete set null,
  network text not null, title text not null, url text,
  views integer not null default 0, likes integer not null default 0, comments integer not null default 0,
  status text not null default 'published' check (status in ('idea','approved','published','blocked')),
  published_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
do $$ declare t text; begin
  foreach t in array array['integrations','canal_pro_listings','sales_machine_runs','sales_machine_tasks','social_accounts','social_posts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t||'_owner', t);
    execute format('create policy %I on public.%I for all using (owner_id = auth.uid()) with check (owner_id = auth.uid())', t||'_owner', t);
    execute format('drop trigger if exists %I on public.%I', t||'_updated_at', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', t||'_updated_at', t);
  end loop;
end $$;
create index if not exists canal_pro_owner_status_idx on public.canal_pro_listings(owner_id,status,quality_score);
create index if not exists tasks_owner_status_idx on public.sales_machine_tasks(owner_id,status,priority);
