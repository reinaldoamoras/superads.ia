
-- WhatsApp gestão de leads/prospecção 1 a 1 (sem disparo automático).
create table if not exists public.whatsapp_followups (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  lead_id uuid references public.leads(id) on delete set null,
  name text not null check (char_length(name) between 2 and 200),
  phone text not null,
  origin text not null default 'manual',
  template_key text not null default 'primeiro_contato',
  message text not null,
  status text not null default 'queued' check (status in ('queued','sent','replied','no_reply','opt_out')),
  next_action text,
  next_action_at timestamptz,
  sent_at timestamptz,
  replied_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.whatsapp_followups enable row level security;
drop policy if exists whatsapp_followups_owner_all on public.whatsapp_followups;
create policy whatsapp_followups_owner_all on public.whatsapp_followups
  for all using (owner_id = auth.uid()) with check (owner_id = auth.uid());
create index if not exists wa_owner_status_idx on public.whatsapp_followups(owner_id,status,next_action_at);
-- provider whatsapp na máquina
alter table public.integrations drop constraint if exists integrations_provider_check;
alter table public.integrations add constraint integrations_provider_check
  check (provider in ('canal_pro','orulo','orbitare','nonstop','teamer','trisul_vendas','instagram','tiktok','youtube','linkedin','kiwify','superbroker','superads','whatsapp'));
