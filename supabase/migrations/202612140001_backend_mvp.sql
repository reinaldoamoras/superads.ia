-- SuperBroker IA + SuperAds IA — backend MVP (shared Supabase project)
-- Run once in Supabase SQL Editor (or `supabase db push`). Idempotent where safe.
-- Security model: RLS on every table; a user only sees/edits own rows.
-- Credits/plan are server-controlled: clients cannot update them directly.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text not null,
  display_name text,
  whatsapp text,
  creci text,
  plan text not null default 'beta',
  credits integer not null default 50 check (credits >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- -------------------------------------------------------------- properties
create table if not exists public.properties (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  title text not null check (char_length(title) between 3 and 200),
  description text,
  price numeric(14,2) check (price is null or price >= 0),
  neighborhood text,
  city text not null default 'São Paulo',
  property_type text not null default 'Apartamento',
  listing_type text not null default 'sale' check (listing_type in ('sale','rent')),
  area_m2 numeric(10,2) check (area_m2 is null or area_m2 > 0),
  bedrooms integer check (bedrooms is null or bedrooms between 0 and 30),
  suites integer check (suites is null or suites between 0 and 30),
  bathrooms integer check (bathrooms is null or bathrooms between 0 and 30),
  parking_spaces integer check (parking_spaces is null or parking_spaces between 0 and 30),
  condo_fee numeric(12,2) check (condo_fee is null or condo_fee >= 0),
  iptu_monthly numeric(12,2) check (iptu_monthly is null or iptu_monthly >= 0),
  costs_confirmed boolean not null default false,
  image_url text,
  status text not null default 'active' check (status in ('active','paused','sold','archived')),
  source text not null default 'manual',
  canal_pro_code text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists properties_owner_idx on public.properties (owner_id, created_at desc);
create index if not exists properties_owner_status_idx on public.properties (owner_id, status);

-- ------------------------------------------------------------------- leads
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  property_id uuid references public.properties (id) on delete set null,
  name text not null check (char_length(name) between 2 and 200),
  email text,
  phone text,
  origin text not null default 'manual',
  stage text not null default 'new'
    check (stage in ('new','contacted','visit','proposal','sold','lost','dormant')),
  temperature text check (temperature is null or temperature in ('cold','warm','hot')),
  next_step text,
  next_step_at timestamptz,
  last_touch_at timestamptz,
  notes text,
  opt_out boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists leads_owner_idx on public.leads (owner_id, created_at desc);
create index if not exists leads_owner_next_idx on public.leads (owner_id, next_step_at);
create index if not exists leads_property_idx on public.leads (property_id);

-- ------------------------------------------------------------- generations
create table if not exists public.generations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  app text not null default 'superbroker' check (app in ('superbroker','superads')),
  kind text not null check (kind in ('text','image','video-start','video-status','video-download','live-token')),
  model text,
  credits_charged integer not null default 0 check (credits_charged >= 0),
  status text not null default 'ok' check (status in ('ok','error')),
  -- Never store prompts, personal data, tokens or API keys here.
  created_at timestamptz not null default now()
);
create index if not exists generations_owner_idx on public.generations (owner_id, created_at desc);

-- ----------------------------------------------------------- subscriptions
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade,
  plan text not null default 'beta',
  source text not null default 'manual' check (source in ('manual','kiwify')),
  status text not null default 'active' check (status in ('active','past_due','canceled','expired')),
  current_period_end timestamptz,
  external_ref text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists subscriptions_owner_idx on public.subscriptions (owner_id, status);

-- ------------------------------------------------------------ updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();
drop trigger if exists properties_updated_at on public.properties;
create trigger properties_updated_at before update on public.properties
  for each row execute function public.set_updated_at();
drop trigger if exists leads_updated_at on public.leads;
create trigger leads_updated_at before update on public.leads
  for each row execute function public.set_updated_at();
drop trigger if exists subscriptions_updated_at on public.subscriptions;
create trigger subscriptions_updated_at before update on public.subscriptions
  for each row execute function public.set_updated_at();

-- ------------------------------------------------- profile on signup
-- Initial credits (50) are granted here, server-side; the client never sets them.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name, credits, plan)
  values (
    new.id,
    coalesce(new.email, ''),
    nullif(new.raw_user_meta_data ->> 'display_name', ''),
    50,
    'beta'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ------------------------------------------------------- credit debit RPC
-- Called by /api/ai with the user's JWT. auth.uid() comes from the token,
-- so a client cannot debit another user's credits or invent a balance.
create or replace function public.consume_ai_credits(p_cost integer)
returns integer
language plpgsql
security definer set search_path = public
as $$
declare
  remaining integer;
begin
  if auth.uid() is null then
    raise exception 'not_authenticated' using errcode = '28000';
  end if;
  if p_cost is null or p_cost < 0 or p_cost > 100 then
    raise exception 'invalid_cost' using errcode = '22023';
  end if;
  update public.profiles
     set credits = credits - p_cost
   where id = auth.uid() and credits >= p_cost
  returning credits into remaining;
  if remaining is null then
    raise exception 'insufficient_credits' using errcode = 'P0001';
  end if;
  return remaining;
end;
$$;
revoke all on function public.consume_ai_credits(integer) from public, anon;
grant execute on function public.consume_ai_credits(integer) to authenticated;

-- --------------------------------------------------------------------- RLS
alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.leads enable row level security;
alter table public.generations enable row level security;
alter table public.subscriptions enable row level security;

-- profiles: read own; update own contact fields only (credits/plan protected
-- by column privileges below). No client insert/delete (trigger + cascade).
drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated using (id = auth.uid());
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
revoke insert, delete on public.profiles from anon, authenticated;
revoke update on public.profiles from anon, authenticated;
grant update (display_name, whatsapp, creci) on public.profiles to authenticated;

-- properties / leads: full CRUD on own rows only.
drop policy if exists properties_own on public.properties;
create policy properties_own on public.properties
  for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

drop policy if exists leads_own on public.leads;
create policy leads_own on public.leads
  for all to authenticated
  using (owner_id = auth.uid()) with check (owner_id = auth.uid());

-- generations: read + insert own (server records with the user JWT).
drop policy if exists generations_select_own on public.generations;
create policy generations_select_own on public.generations
  for select to authenticated using (owner_id = auth.uid());
drop policy if exists generations_insert_own on public.generations;
create policy generations_insert_own on public.generations
  for insert to authenticated with check (owner_id = auth.uid());
revoke update, delete on public.generations from anon, authenticated;

-- subscriptions: read own; writes are manual/service-role only (Kiwify later).
drop policy if exists subscriptions_select_own on public.subscriptions;
create policy subscriptions_select_own on public.subscriptions
  for select to authenticated using (owner_id = auth.uid());
revoke insert, update, delete on public.subscriptions from anon, authenticated;
