-- ============================================================
-- SALES INTELLIGENCE — Kör HELA filen i Supabase SQL Editor
-- Dashboard → SQL Editor → New query → Klistra in → Run
-- ============================================================

-- 1. TABELLER
-- ----------------------------------------------------------

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  role text not null check (role in ('COACH', 'SELLER', 'MANAGER')),
  avatar text,
  auth_provider text default 'EMAIL',
  bank_id_verified boolean default false,
  created_at timestamptz default now()
);

create table if not exists org_registry (
  org_number text primary key,
  name text not null,
  industry text,
  employees int
);

create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  org_number text unique not null,
  name text not null,
  logo text,
  brand_color text default '#5856d6',
  industry text,
  avg_deal_value int default 0,
  close_rate float default 0,
  sales_cycle_days int default 45,
  contact_name text,
  contact_role text,
  employees int,
  seller_count int default 0,
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

create table if not exists company_access (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  verified boolean default false,
  unique(user_id, company_id)
);

create table if not exists teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company_id uuid references companies(id) on delete cascade,
  coach_id uuid references profiles(id),
  program text,
  pipeline_value bigint default 0,
  active_deals int default 0,
  created_at timestamptz default now()
);

create table if not exists team_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  team_id uuid references teams(id) on delete cascade,
  unique(user_id, team_id)
);

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references profiles(id) on delete cascade,
  company_name text not null,
  contact_name text,
  contact_email text,
  contact_phone text,
  phase int default 0 check (phase between 0 and 4),
  status text default 'Ny',
  value int default 0,
  contract_months int,
  next_meeting timestamptz,
  calendar_provider text,
  signed_contract_path text,
  closed_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists customer_notes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references customers(id) on delete cascade,
  content text not null,
  created_at timestamptz default now()
);

create table if not exists seller_goals (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references profiles(id) on delete cascade,
  title text not null,
  target int not null,
  current int default 0,
  unit text not null,
  deadline timestamptz,
  created_at timestamptz default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade,
  title text not null,
  content text not null,
  created_at timestamptz default now()
);

create table if not exists challenges (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade,
  title text not null,
  description text not null,
  xp_reward int default 50,
  coin_reward int default 25,
  deadline timestamptz,
  created_at timestamptz default now()
);

create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade,
  title text not null,
  content text not null,
  sent_to_manager boolean default false,
  created_at timestamptz default now()
);

-- 2. AUTO-PROFIL VID REGISTRERING
-- ----------------------------------------------------------

create or replace function handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'SELLER')
  )
  on conflict (id) do update set
    name = excluded.name,
    role = coalesce(excluded.role, profiles.role);
  return new;
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant all on table public.profiles to supabase_auth_admin;
grant execute on function public.handle_new_user() to supabase_auth_admin;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- 3. TESTDATA — Org-register
-- ----------------------------------------------------------

insert into org_registry (org_number, name, industry, employees) values
  ('5561234567', 'TechCorp AB', 'SaaS / Tech', 85),
  ('5598765432', 'FinanceFlow AB', 'Fintech', 120),
  ('5567890123', 'Nordic Solutions HB', 'Konsult', 12)
on conflict (org_number) do nothing;

-- 4. ROW LEVEL SECURITY
-- ----------------------------------------------------------

alter table profiles enable row level security;
alter table companies enable row level security;
alter table customers enable row level security;
alter table customer_notes enable row level security;
alter table seller_goals enable row level security;
alter table teams enable row level security;
alter table team_members enable row level security;
alter table messages enable row level security;
alter table challenges enable row level security;
alter table reports enable row level security;
alter table company_access enable row level security;
alter table org_registry enable row level security;

-- Profiler
drop policy if exists "Users read own profile" on profiles;
create policy "Users read own profile" on profiles for select using (auth.uid() = id);
drop policy if exists "Users update own profile" on profiles;
create policy "Users update own profile" on profiles for update using (auth.uid() = id);

-- Org-register (även för ej inloggade via API med anon key + RLS bypass för select)
drop policy if exists "Anyone read org_registry" on org_registry;
create policy "Anyone read org_registry" on org_registry for select using (true);

-- Customers
drop policy if exists "Sellers manage own customers" on customers;
create policy "Sellers manage own customers" on customers for all using (auth.uid() = seller_id);

-- Customer notes
drop policy if exists "Notes via customer" on customer_notes;
create policy "Notes via customer" on customer_notes for all using (
  exists (select 1 from customers c where c.id = customer_id and c.seller_id = auth.uid())
);

-- Seller goals
drop policy if exists "Sellers manage own goals" on seller_goals;
create policy "Sellers manage own goals" on seller_goals for all using (auth.uid() = seller_id);

-- Companies
drop policy if exists "Authenticated read companies" on companies;
create policy "Authenticated read companies" on companies for select to authenticated using (true);
drop policy if exists "Coaches create companies" on companies;
create policy "Coaches create companies" on companies for insert to authenticated with check (
  exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'COACH')
);
drop policy if exists "Coaches update companies" on companies;
create policy "Coaches update companies" on companies for update to authenticated using (
  exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'COACH')
);

-- Company access
drop policy if exists "Users read own company access" on company_access;
create policy "Users read own company access" on company_access for select using (auth.uid() = user_id);
drop policy if exists "Users insert company access" on company_access;
create policy "Users insert company access" on company_access for insert with check (auth.uid() = user_id);

-- Teams
drop policy if exists "Team read" on teams;
create policy "Team read" on teams for select to authenticated using (true);
drop policy if exists "Coach manages teams" on teams;
create policy "Coach manages teams" on teams for all using (
  coach_id = auth.uid() or
  exists (select 1 from team_members tm where tm.team_id = teams.id and tm.user_id = auth.uid())
);

-- Team members
drop policy if exists "Team members read" on team_members;
create policy "Team members read" on team_members for select to authenticated using (true);

-- Messages, challenges, reports
drop policy if exists "Messages read" on messages;
create policy "Messages read" on messages for select to authenticated using (true);
drop policy if exists "Coach sends messages" on messages;
create policy "Coach sends messages" on messages for insert to authenticated with check (
  exists (select 1 from teams t where t.id = team_id and t.coach_id = auth.uid())
);

drop policy if exists "Challenges read" on challenges;
create policy "Challenges read" on challenges for select to authenticated using (true);
drop policy if exists "Coach creates challenges" on challenges;
create policy "Coach creates challenges" on challenges for insert to authenticated with check (
  exists (select 1 from teams t where t.id = team_id and t.coach_id = auth.uid())
);

drop policy if exists "Reports read" on reports;
create policy "Reports read" on reports for select to authenticated using (true);
drop policy if exists "Coach creates reports" on reports;
create policy "Coach creates reports" on reports for insert to authenticated with check (
  exists (select 1 from teams t where t.id = team_id and t.coach_id = auth.uid())
);

-- 5. STORAGE — Avtalsbucket
-- ----------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('contracts', 'contracts', false)
on conflict (id) do nothing;

drop policy if exists "Sellers upload contracts" on storage.objects;
create policy "Sellers upload contracts" on storage.objects for insert to authenticated with check (
  bucket_id = 'contracts' and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "Sellers read own contracts" on storage.objects;
create policy "Sellers read own contracts" on storage.objects for select to authenticated using (
  bucket_id = 'contracts' and (storage.foldername(name))[1] = auth.uid()::text
);

-- Klart! Nästa steg: kör npm run setup i terminalen för att skapa testkonton.
