-- Central do Corretor (SuperBroker + SuperAds, mesmo Supabase)
-- CRM pipeline, agenda, scripts e atividades. Reusa leads/canal_pro_listings/
-- sales_machine_tasks/social_posts das migrations 001/002. RLS owner-only.
-- Rodar depois de 202612140001 e 202612140002 (e da 003 WhatsApp, se existir).
create table if not exists public.lead_activities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete cascade,
  property_id uuid references public.properties(id) on delete set null,
  kind text not null default 'follow_up'
    check (kind in ('follow_up','visit','proposal','call','whatsapp','email','note')),
  title text not null, detail text,
  scheduled_at timestamptz, done_at timestamptz,
  status text not null default 'pending' check (status in ('pending','done','canceled')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.scripts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  category text not null default 'geral', title text not null, body text not null,
  channel text not null default 'whatsapp'
    check (channel in ('whatsapp','email','linkedin','instagram','ligacao','presencial')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
do $$ declare t text; begin
  foreach t in array array['lead_activities','scripts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists %I on public.%I', t||'_owner', t);
    execute format('create policy %I on public.%I for all using (owner_id = auth.uid()) with check (owner_id = auth.uid())', t||'_owner', t);
    execute format('drop trigger if exists %I on public.%I', t||'_updated_at', t);
    execute format('create trigger %I before update on public.%I for each row execute function public.set_updated_at()', t||'_updated_at', t);
  end loop;
end $$;
create index if not exists lead_activities_owner_sched_idx on public.lead_activities(owner_id,status,scheduled_at);
create index if not exists lead_activities_lead_idx on public.lead_activities(lead_id);
create index if not exists scripts_owner_idx on public.scripts(owner_id,category);
