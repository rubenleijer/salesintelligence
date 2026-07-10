-- Kör EFTER att du skapat auth-användare i Supabase Dashboard
-- Testkonton att skapa under Authentication → Users:
--   coach@test.com  / test  (metadata: {"role":"COACH","name":"Anna Lindqvist"})
--   test@test.com   / test  (metadata: {"role":"MANAGER","name":"Henrik Svensson"})
--   seller@test.com / test  (metadata: {"role":"SELLER","name":"Erik Johansson"})

-- Org-register (Bolagsverket-simulering)
insert into org_registry (org_number, name, industry, employees) values
  ('5561234567', 'TechCorp AB', 'SaaS / Tech', 85),
  ('5598765432', 'FinanceFlow AB', 'Fintech', 120),
  ('5567890123', 'Nordic Solutions HB', 'Konsult', 12)
on conflict (org_number) do nothing;

-- Företag (kräver att coach-profil finns)
-- Ersätt COACH_USER_ID med faktiskt UUID från profiles-tabellen efter registrering
-- insert into companies (...) values (...);
