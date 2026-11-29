-- Run this in your Supabase SQL Editor:
-- https://supabase.com/dashboard/project/eursuqfgndoumibnxeuf/sql

-- 1. Products table
create table if not exists public.products (
  id text primary key,
  name text not null,
  category text not null,
  gem text not null,
  metal text not null default '',
  price numeric not null default 0,
  old_price numeric,
  image text not null,
  second text,
  description text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_created_at_idx on public.products (created_at);

-- 2. Enable Row Level Security (public read; writes happen server-side via service_role)
alter table public.products enable row level security;

drop policy if exists "Public read access for products" on public.products;
create policy "Public read access for products"
  on public.products
  for select
  to anon, authenticated
  using (true);

-- 3. Public storage bucket for newly uploaded product images
insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "Public read access for product-images" on storage.objects;
create policy "Public read access for product-images"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'product-images');

-- 4. Site settings table (stores Home Collection featured product IDs, etc.)
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

drop policy if exists "Public read access for site_settings" on public.site_settings;
create policy "Public read access for site_settings"
  on public.site_settings
  for select
  to anon, authenticated
  using (true);
