-- SaaS vendável SuperBroker + SuperAds (mesmo Supabase) — 14/12/2026
-- Planos/assinatura, onboarding, admin MRR, prova lead/venda.
-- SEM cobrança automática: checkout Kiwify é link configurável (env no app);
-- ativação de assinatura só via service-role/webhook futuro. Rodar após 001-005.

-- ------------------------------------------------------------------ plans
create table if not exists public.plans (
  id text primary key,
  name text not null,
  price_cents integer not null default 0 check (price_cents >= 0),
  billing_cycle text not null default 'monthly' check (billing_cycle in ('monthly','yearly','once')),
  credits_monthly integer not null default 0,
  features jsonb not null default '[]'::jsonb,
  checkout_url text,
  active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
-- Preços de lançamento propostos — ajustar antes de vender (sem promessa de resultado).
insert into public.plans (id, name, price_cents, credits_monthly, features, sort_order) values
  ('beta', 'Beta', 0, 50, '["Acesso beta","50 créditos IA","CRM e máquina de vendas"]', 0),
  ('essencial', 'Essencial', 4900, 200, '["CRM pipeline completo","WhatsApp 1 a 1 com scripts","Radar de conteúdo","200 créditos IA/mês"]', 1),
  ('pro', 'Pro', 9700, 600, '["Tudo do Essencial","Anúncios Canal Pro + alertas de nota","Calculadora fluxo/comissão","600 créditos IA/mês"]', 2),
  ('imobiliaria', 'Imobiliária', 29700, 2000, '["Tudo do Pro","Equipe e relatórios de gestão","Prova lead/venda por corretor","2000 créditos IA/mês"]', 3)
on conflict (id) do update set name = excluded.name, price_cents = excluded.price_cents,
  credits_monthly = excluded.credits_monthly, features = excluded.features,
  sort_order = excluded.sort_order, updated_at = now();

-- ------------------------------------------------------- profiles: SaaS
alter table public.profiles add column if not exists role text not null default 'broker'
  check (role in ('broker','admin'));
alter table public.profiles add column if not exists city text;
alter table public.profiles add column if not exists neighborhoods text;
alter table public.profiles add column if not exists focus text;
alter table public.profiles add column if not exists onboarding_step integer not null default 0;
alter table public.profiles add column if not exists onboarding_completed_at timestamptz;
alter table public.profiles add column if not exists terms_accepted_at timestamptz;
alter table public.profiles add column if not exists terms_version text;
-- Cliente só edita campos de onboarding/contato; role/plan/credits seguem protegidos.
grant update (display_name, whatsapp, creci, city, neighborhoods, focus,
  onboarding_step, onboarding_completed_at, terms_accepted_at, terms_version)
  on public.profiles to authenticated;

-- --------------------------------------------------- subscriptions: SaaS
alter table public.subscriptions add column if not exists plan_id text references public.plans(id);
alter table public.subscriptions add column if not exists price_cents integer;
alter table public.subscriptions add column if not exists billing_cycle text default 'monthly';
alter table public.subscriptions add column if not exists trial_ends_at timestamptz;
alter table public.subscriptions add column if not exists canceled_at timestamptz;
alter table public.subscriptions add column if not exists kiwify_order_id text;
alter table public.subscriptions add column if not exists kiwify_customer_email text;
create unique index if not exists subscriptions_kiwify_order_idx
  on public.subscriptions (kiwify_order_id) where kiwify_order_id is not null;

-- -------------------------------------------------------- checkout intents
-- Clique em "Assinar" registra intenção (sem cobrar). Webhook Kiwify futuro
-- reconcilia intent -> subscription via service-role.
create table if not exists public.checkout_intents (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  plan_id text not null references public.plans(id),
  email text,
  status text not null default 'clicked' check (status in ('clicked','paid','canceled','expired')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists checkout_intents_owner_idx on public.checkout_intents(owner_id, created_at desc);

-- ------------------------------------------------------------- prova venda
alter table public.leads add column if not exists sale_value numeric(14,2);
alter table public.leads add column if not exists sold_at timestamptz;

-- ------------------------------------------------------------------- RLS
alter table public.plans enable row level security;
alter table public.checkout_intents enable row level security;

drop policy if exists plans_read on public.plans;
create policy plans_read on public.plans for select to authenticated using (active);
revoke insert, update, delete on public.plans from anon, authenticated;
grant select on public.plans to authenticated;

drop policy if exists checkout_intents_own on public.checkout_intents;
create policy checkout_intents_own on public.checkout_intents
  for all to authenticated using (owner_id = auth.uid()) with check (owner_id = auth.uid());
grant select, insert, update, delete on public.checkout_intents to authenticated;

-- Admin lê perfis/assinaturas de todos (role='admin'); corretor só o próprio.
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
revoke all on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

drop policy if exists profiles_select_admin on public.profiles;
create policy profiles_select_admin on public.profiles
  for select to authenticated using (public.is_admin());
drop policy if exists subscriptions_select_admin on public.subscriptions;
create policy subscriptions_select_admin on public.subscriptions
  for select to authenticated using (public.is_admin());

-- ---------------------------------------------------------- admin metrics
-- MRR = soma price_cents de assinaturas ativas mensais (+ anuais/12).
create or replace function public.admin_metrics()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare result jsonb;
begin
  if not public.is_admin() then
    raise exception 'not_admin' using errcode = '42501';
  end if;
  select jsonb_build_object(
    'users_total', (select count(*) from public.profiles),
    'users_7d', (select count(*) from public.profiles where created_at >= now() - interval '7 days'),
    'users_30d', (select count(*) from public.profiles where created_at >= now() - interval '30 days'),
    'onboarding_completed', (select count(*) from public.profiles where onboarding_completed_at is not null),
    'subscriptions_active', (select count(*) from public.subscriptions where status = 'active'),
    'subscriptions_past_due', (select count(*) from public.subscriptions where status = 'past_due'),
    'subscriptions_canceled_30d', (select count(*) from public.subscriptions
       where canceled_at >= now() - interval '30 days'),
    'mrr_cents', coalesce((select sum(case when billing_cycle = 'yearly'
        then price_cents / 12.0 else price_cents end)
      from public.subscriptions where status = 'active' and price_cents is not null), 0),
    'checkout_intents_30d', (select count(*) from public.checkout_intents
       where created_at >= now() - interval '30 days'),
    'plans_breakdown', coalesce((select jsonb_object_agg(plan, n) from (
        select coalesce(plan_id, plan) as plan, count(*) as n
        from public.subscriptions where status = 'active' group by 1) s), '{}'::jsonb),
    'leads_total', (select count(*) from public.leads),
    'sales_total', (select count(*) from public.leads where stage = 'sold'),
    'sales_value_total', coalesce((select sum(sale_value) from public.leads where stage = 'sold'), 0),
    'generations_30d', (select count(*) from public.generations
       where created_at >= now() - interval '30 days')
  ) into result;
  return result;
end;
$$;
revoke all on function public.admin_metrics() from public, anon;
grant execute on function public.admin_metrics() to authenticated;

-- Promover o dono a admin (rodar manualmente, trocando o e-mail se preciso):
-- update public.profiles set role = 'admin' where lower(email) = 'reinaldo.amoras@icloud.com';
