-- Vishal Enterprises — Postgres / Supabase schema (documented alternative backend).
-- The built-in app uses SQLite (src/db.js) with the identical tables below.
-- To migrate: run this file in Supabase SQL Editor, then follow docs/SUPABASE.md.
-- Authorization note: in Supabase, keep Row Level Security ON and only allow
-- writes from the server (service role) after checking the signed-in email
-- against ADMIN_EMAIL — never expose the service role key to the browser.

create table if not exists users (
  id bigint generated always as identity primary key,
  email text not null unique,
  password_hash text not null,
  created_at timestamptz not null default now()
);

create table if not exists categories (
  id bigint generated always as identity primary key,
  slug text not null unique,
  name_en text not null,
  name_hi text default '',
  name_mr text default '',
  icon text default '📦',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists items (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('product','service')),
  sku text default '',
  name_en text not null,
  name_hi text default '',
  name_mr text default '',
  description_en text default '',
  description_hi text default '',
  description_mr text default '',
  category_id bigint references categories(id) on delete set null,
  image_url text default '',
  icon text default '📦',
  price numeric,
  price_label text default '',
  featured boolean not null default false,
  published boolean not null default false,
  archived boolean not null default false,
  sort_order int not null default 0,
  stock_status text not null default 'in_stock',
  moq int not null default 1,
  lead_days int,
  rating numeric,
  badge text default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists idx_items_kind_pub on items(kind, published, archived, sort_order);

create table if not exists settings (
  key text primary key,
  value text not null default ''
);

create table if not exists enquiries (
  id bigint generated always as identity primary key,
  name text not null,
  phone text not null,
  email text default '',
  interest text default '',
  message text not null,
  created_at timestamptz not null default now()
);

-- Row Level Security: public can only READ published items / categories / settings.
alter table categories enable row level security;
alter table items enable row level security;
alter table settings enable row level security;
alter table enquiries enable row level security;
alter table users enable row level security;

create policy "public read categories" on categories for select using (true);
create policy "public read published items" on items for select using (published = true and archived = false);
create policy "public read settings" on settings for select using (true);
create policy "public insert enquiries" on enquiries for insert with check (true);
-- No public insert/update/delete policies for items/categories/settings/users:
-- all writes go through the server after ADMIN_EMAIL authorization.
