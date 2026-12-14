-- Anúncio completo Canal Pro
alter table public.canal_pro_listings
 add column if not exists photos jsonb not null default '[]'::jsonb,
 add column if not exists description text,
 add column if not exists bedrooms integer, add column if not exists suites integer,
 add column if not exists bathrooms integer, add column if not exists parking integer,
 add column if not exists condo numeric(14,2), add column if not exists iptu numeric(14,2),
 add column if not exists features jsonb not null default '[]'::jsonb,
 add column if not exists public_url text;
