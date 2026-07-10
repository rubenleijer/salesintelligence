-- ============================================================
-- SCHEMA V2 — Kör i Supabase SQL Editor efter fresh-setup.sql
-- Lägger till team-mål, säljarroster, coach-RLS och företagspaket
-- ============================================================

-- Team-mål & coach-anteckningar
alter table public.teams
  add column if not exists target_meetings_weekly int default 8,
  add column if not exists revenue_goal bigint default 0,
  add column if not exists coach_notes text;

-- Säljare i team (innan de har konto)
create table if not exists public.team_roster (
  id uuid primary key default gen_random_uuid(),
  team_id uuid references public.teams(id) on delete cascade not null,
  name text not null,
  email text,
  profile_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz default now()
);

alter table public.team_roster enable row level security;

-- Färdiga företagspaket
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

-- RLS: coach kan läsa sina team-säljares profiler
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

-- RLS: coach hanterar team_members
drop policy if exists "Coaches manage team members" on public.team_members;
create policy "Coaches manage team members" on public.team_members
  for all using (
    exists (
      select 1 from public.teams t
      where t.id = team_id and t.coach_id = auth.uid()
    )
  );

-- RLS: coach hanterar team_roster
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

-- RLS: coach läser sina teams säljares kunder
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

-- RLS: coach läser seller_goals för sitt team
drop policy if exists "Coaches read team goals" on public.seller_goals;
create policy "Coaches read team goals" on public.seller_goals
  for select using (
    exists (
      select 1 from public.team_members tm
      join public.teams t on t.id = tm.team_id
      where tm.user_id = seller_goals.seller_id and t.coach_id = auth.uid()
    )
  );

-- RLS: coach skapar seller_goals
drop policy if exists "Coaches create team goals" on public.seller_goals;
create policy "Coaches create team goals" on public.seller_goals
  for insert with check (
    exists (
      select 1 from public.team_members tm
      join public.teams t on t.id = tm.team_id
      where tm.user_id = seller_goals.seller_id and t.coach_id = auth.uid()
    )
  );
