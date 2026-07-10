-- ============================================================
-- SALES INTELLIGENCE — FRESH SETUP (kör i Supabase SQL Editor)
--
-- Använd detta om:
-- - du skapat ett nytt Supabase-projekt
-- - tabeller saknas eller är trasiga
-- - du får fel som "relation does not exist"
--
-- VARNING: Raderar all befintlig app-data i public-schema!
-- ============================================================

-- 0. RENSA GAMMALT (säkert att köra även på tomt projekt)
-- ----------------------------------------------------------

drop trigger if exists on_auth_user_created on auth.users;
drop function if exists public.handle_new_user() cascade;

drop policy if exists "Sellers read own contracts" on storage.objects;
drop policy if exists "Sellers upload contracts" on storage.objects;

drop table if exists public.reports cascade;
drop table if exists public.challenges cascade;
drop table if exists public.messages cascade;
drop table if exists public.seller_goals cascade;
drop table if exists public.customer_notes cascade;
drop table if exists public.customers cascade;
drop table if exists public.team_members cascade;
drop table if exists public.teams cascade;
drop table if exists public.company_access cascade;
drop table if exists public.companies cascade;
drop table if exists public.org_registry cascade;
drop table if exists public.profiles cascade;

delete from storage.buckets where id = 'contracts';

-- 1. TABELLER
-- ----------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null,
  role text not null check (role in ('COACH', 'SELLER', 'MANAGER')),
  avatar text,
  auth_provider text default 'EMAIL',
  bank_id_verified boolean default false,
  created_at timestamptz default now()
);

create table public.org_registry (
  org_number text primary key,
  name text not null,
  industry text,
  employees int
);

create table public.companies (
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
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

create table public.company_access (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  company_id uuid references public.companies(id) on delete cascade,
  verified boolean default false,
  unique(user_id, company_id)
);

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company_id uuid references public.companies(id) on delete cascade,
  coach_id uuid references public.profiles(id),
  program text,
  pipeline_value bigint default 0,
  active_deals int default 0,
  created_at timestamptz default now()
);

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles(id) on delete cascade,
  team_id uuid references public.teams(id) on delete cascade,
  unique(user_id, team_id)
);

create table public.customers (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references public.profiles(id) on delete cascade,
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

create table public.customer_notes (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.customers(id) on delete cascade,
  content text not null,
  created_at timestamptz default now()
);

create table public.seller_goals (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid references public.profiles(id) on delete cascade,
  title text not null,
  target int not null,
  current int default 0,
  unit text not null,
  deadline timestamptz,
  created_at timestamptz default now()
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(id) on delete cascade,
  title text not null,
  content text not null,
  created_at timestamptz default now()
);

create table public.challenges (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(id) on delete cascade,
  title text not null,
  description text not null,
  xp_reward int default 50,
  coin_reward int default 25,
  deadline timestamptz,
  created_at timestamptz default now()
);

create table public.reports (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(id) on delete cascade,
  title text not null,
  content text not null,
  sent_to_manager boolean default false,
  created_at timestamptz default now()
);

-- 2. AUTO-PROFIL VID REGISTRERING
-- ----------------------------------------------------------

create or replace function public.handle_new_user()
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

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 3. TESTDATA — Org-register
-- ----------------------------------------------------------

insert into public.org_registry (org_number, name, industry, employees) values
  ('5561234567', 'TechCorp AB', 'SaaS / Tech', 85),
  ('5598765432', 'FinanceFlow AB', 'Fintech', 120),
  ('5567890123', 'Nordic Solutions HB', 'Konsult', 12);

-- 4. ROW LEVEL SECURITY
-- ----------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.customers enable row level security;
alter table public.customer_notes enable row level security;
alter table public.seller_goals enable row level security;
alter table public.teams enable row level security;
alter table public.team_members enable row level security;
alter table public.messages enable row level security;
alter table public.challenges enable row level security;
alter table public.reports enable row level security;
alter table public.company_access enable row level security;
alter table public.org_registry enable row level security;

create policy "Users read own profile" on public.profiles
  for select using (auth.uid() = id);

create policy "Users update own profile" on public.profiles
  for update using (auth.uid() = id);

create policy "Anyone read org_registry" on public.org_registry
  for select using (true);

create policy "Sellers manage own customers" on public.customers
  for all using (auth.uid() = seller_id);

create policy "Notes via customer" on public.customer_notes
  for all using (
    exists (
      select 1 from public.customers c
      where c.id = customer_id and c.seller_id = auth.uid()
    )
  );

create policy "Sellers manage own goals" on public.seller_goals
  for all using (auth.uid() = seller_id);

create policy "Authenticated read companies" on public.companies
  for select to authenticated using (true);

create policy "Coaches create companies" on public.companies
  for insert to authenticated with check (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'COACH'
    )
  );

create policy "Coaches update companies" on public.companies
  for update to authenticated using (
    exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.role = 'COACH'
    )
  );

create policy "Users read own company access" on public.company_access
  for select using (auth.uid() = user_id);

create policy "Users insert company access" on public.company_access
  for insert with check (auth.uid() = user_id);

create policy "Team read" on public.teams
  for select to authenticated using (true);

create policy "Coach manages teams" on public.teams
  for all using (
    coach_id = auth.uid() or
    exists (
      select 1 from public.team_members tm
      where tm.team_id = teams.id and tm.user_id = auth.uid()
    )
  );

create policy "Team members read" on public.team_members
  for select to authenticated using (true);

create policy "Messages read" on public.messages
  for select to authenticated using (true);

create policy "Coach sends messages" on public.messages
  for insert to authenticated with check (
    exists (
      select 1 from public.teams t
      where t.id = team_id and t.coach_id = auth.uid()
    )
  );

create policy "Challenges read" on public.challenges
  for select to authenticated using (true);

create policy "Coach creates challenges" on public.challenges
  for insert to authenticated with check (
    exists (
      select 1 from public.teams t
      where t.id = team_id and t.coach_id = auth.uid()
    )
  );

create policy "Reports read" on public.reports
  for select to authenticated using (true);

create policy "Coach creates reports" on public.reports
  for insert to authenticated with check (
    exists (
      select 1 from public.teams t
      where t.id = team_id and t.coach_id = auth.uid()
    )
  );

-- 5. STORAGE — Avtalsbucket
-- ----------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('contracts', 'contracts', false);

create policy "Sellers upload contracts" on storage.objects
  for insert to authenticated with check (
    bucket_id = 'contracts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Sellers read own contracts" on storage.objects
  for select to authenticated using (
    bucket_id = 'contracts'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- Klart!
-- Nästa steg: kör "npm run setup" lokalt för att skapa testkonton.

-- 6. SCHEMA V2 — team-mål, roster, paket, coach-RLS
-- ----------------------------------------------------------

alter table public.teams
  add column if not exists target_meetings_weekly int default 8,
  add column if not exists revenue_goal bigint default 0,
  add column if not exists coach_notes text;

create table if not exists public.team_roster (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(id) on delete cascade not null,
  name text not null,
  email text,
  profile_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

alter table public.team_roster enable row level security;

create table if not exists public.company_packages (
  id text primary key,
  name text not null,
  org_number text not null,
  industry text,
  avg_deal_value int not null,
  close_rate float not null,
  seller_count int not null default 2,
  sales_cycle_days int default 45,
  brand_color text default '#5856d6',
  program text,
  target_meetings_weekly int default 8,
  description text
);

alter table public.company_packages enable row level security;

insert into public.company_packages (
  id, name, org_number, industry, avg_deal_value, close_rate,
  seller_count, sales_cycle_days, brand_color, program,
  target_meetings_weekly, description
) values (
  'acord-group',
  'Acord Group AB',
  '5591234567',
  'Försäkring & finans',
  200000,
  21,
  2,
  60,
  '#1d4ed8',
  'Strategic Selling Mastery',
  10,
  'Färdigt paket: 2 säljare, 200k snittaffär, 21% avslut.'
) on conflict (id) do update set
  name = excluded.name,
  avg_deal_value = excluded.avg_deal_value,
  close_rate = excluded.close_rate,
  seller_count = excluded.seller_count;

insert into public.org_registry (org_number, name, industry, employees) values
  ('5591234567', 'Acord Group AB', 'Försäkring & finans', 45)
on conflict (org_number) do update set
  name = excluded.name,
  industry = excluded.industry;

drop policy if exists "Coaches read team member profiles" on public.profiles;
create policy "Coaches read team member profiles" on public.profiles
  for select using (
    exists (
      select 1 from public.team_members tm
      join public.teams t on t.id = tm.team_id
      where tm.user_id = profiles.id and t.coach_id = auth.uid()
    )
    or exists (
      select 1 from public.team_roster tr
      join public.teams t on t.id = tr.team_id
      where tr.profile_id = profiles.id and t.coach_id = auth.uid()
    )
  );

drop policy if exists "Coaches manage team members" on public.team_members;
create policy "Coaches manage team members" on public.team_members
  for all using (
    exists (
      select 1 from public.teams t
      where t.id = team_id and t.coach_id = auth.uid()
    )
  );

drop policy if exists "Coaches manage team roster" on public.team_roster;
create policy "Coaches manage team roster" on public.team_roster
  for all using (
    exists (
      select 1 from public.teams t
      where t.id = team_id and t.coach_id = auth.uid()
    )
  );

drop policy if exists "Anyone read company packages" on public.company_packages;
create policy "Anyone read company packages" on public.company_packages
  for select using (true);

drop policy if exists "Coaches read team customers" on public.customers;
create policy "Coaches read team customers" on public.customers
  for select using (
    exists (
      select 1 from public.team_members tm
      join public.teams t on t.id = tm.team_id
      where tm.user_id = customers.seller_id and t.coach_id = auth.uid()
    )
    or exists (
      select 1 from public.team_roster tr
      join public.teams t on t.id = tr.team_id
      where tr.profile_id = customers.seller_id and t.coach_id = auth.uid()
    )
  );

drop policy if exists "Coaches read team goals" on public.seller_goals;
create policy "Coaches read team goals" on public.seller_goals
  for select using (
    exists (
      select 1 from public.team_members tm
      join public.teams t on t.id = tm.team_id
      where tm.user_id = seller_goals.seller_id and t.coach_id = auth.uid()
    )
  );

drop policy if exists "Coaches create team goals" on public.seller_goals;
create policy "Coaches create team goals" on public.seller_goals
  for insert with check (
    exists (
      select 1 from public.team_members tm
      join public.teams t on t.id = tm.team_id
      where tm.user_id = seller_goals.seller_id and t.coach_id = auth.uid()
    )
  );
