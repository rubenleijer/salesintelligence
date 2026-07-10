-- Sales Intelligence — Supabase schema
-- Kör i Supabase SQL Editor eller via supabase db push

-- Profiler (kopplas till auth.users)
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

-- Org-register (simulerar Bolagsverket / extern databas)
create table if not exists org_registry (
  org_number text primary key,
  name text not null,
  industry text,
  employees int
);

-- Företag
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

-- Behörighet till företag (VD/säljchef efter BankID)
create table if not exists company_access (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  company_id uuid references companies(id) on delete cascade,
  verified boolean default false,
  unique(user_id, company_id)
);

-- Team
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

-- Teammedlemmar
create table if not exists team_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references profiles(id) on delete cascade,
  team_id uuid references teams(id) on delete cascade,
  unique(user_id, team_id)
);

-- CRM — kunder (fas 0–4, fas 4 = stängd)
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
  calendar_provider text check (calendar_provider in ('google', 'apple', 'microsoft', null)),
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

-- Säljarmål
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

-- Coach → team meddelanden
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade,
  title text not null,
  content text not null,
  created_at timestamptz default now()
);

-- Utmaningar / övningar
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

-- Rapporter till VD/säljchef
create table if not exists reports (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references teams(id) on delete cascade,
  title text not null,
  content text not null,
  sent_to_manager boolean default false,
  created_at timestamptz default now()
);

-- Auto-skapa profil vid registrering
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into profiles (id, email, name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'SELLER')
  );
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- RLS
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

-- Profiler: läs egen, coaches läser sina teammedlemmar
create policy "Users read own profile" on profiles for select using (auth.uid() = id);
create policy "Users update own profile" on profiles for update using (auth.uid() = id);

-- Org registry: alla inloggade kan söka
create policy "Authenticated read org_registry" on org_registry for select to authenticated using (true);

-- Customers: säljare hanterar egna
create policy "Sellers manage own customers" on customers for all using (auth.uid() = seller_id);

-- Customer notes: via customer ownership
create policy "Notes via customer" on customer_notes for all using (
  exists (select 1 from customers c where c.id = customer_id and c.seller_id = auth.uid())
);

-- Seller goals
create policy "Sellers manage own goals" on seller_goals for all using (auth.uid() = seller_id);

-- Companies: coaches skapar, alla inloggade läser
create policy "Authenticated read companies" on companies for select to authenticated using (true);
create policy "Coaches create companies" on companies for insert to authenticated with check (
  exists (select 1 from profiles p where p.id = auth.uid() and p.role = 'COACH')
);

-- Teams, messages, challenges, reports: coach + team members
create policy "Team access" on teams for select to authenticated using (true);
create policy "Coach manages teams" on teams for all using (
  coach_id = auth.uid() or
  exists (select 1 from team_members tm where tm.team_id = id and tm.user_id = auth.uid())
);

create policy "Messages read" on messages for select to authenticated using (true);
create policy "Coach sends messages" on messages for insert to authenticated with check (
  exists (select 1 from teams t where t.id = team_id and t.coach_id = auth.uid())
);

create policy "Challenges read" on challenges for select to authenticated using (true);
create policy "Coach creates challenges" on challenges for insert to authenticated with check (
  exists (select 1 from teams t where t.id = team_id and t.coach_id = auth.uid())
);

create policy "Reports read" on reports for select to authenticated using (true);
create policy "Coach creates reports" on reports for insert to authenticated with check (
  exists (select 1 from teams t where t.id = team_id and t.coach_id = auth.uid())
);

-- Storage bucket för avtal (skapa i Supabase Dashboard → Storage)
-- Bucket: contracts (private)
-- Policy: säljare laddar upp till {user_id}/{customer_id}/
