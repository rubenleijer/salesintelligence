/**
 * Skapar testkonton och företagspaket i Supabase Auth.
 * Kräver SUPABASE_SERVICE_ROLE_KEY i .env.local
 *
 * Kör: npm run setup
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

const envPath = resolve(process.cwd(), ".env.local");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const [key, ...rest] = line.split("=");
    if (key && rest.length && !key.startsWith("#")) {
      process.env[key.trim()] = rest.join("=").trim();
    }
  }
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error("\n❌ Saknar miljövariabler i .env.local");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const testUsers = [
  { email: "coach@test.com", password: "test", name: "Anna Lindqvist", role: "COACH" },
  { email: "test@test.com", password: "test", name: "Henrik Svensson", role: "MANAGER" },
  { email: "viggo@test.com", password: "test", name: "Viggo", role: "SELLER" },
  { email: "ruben@test.com", password: "test", name: "Ruben", role: "SELLER" },
  { email: "seller@test.com", password: "test", name: "Erik Johansson", role: "SELLER" },
];

async function ensureUser(user) {
  const { data: existing } = await supabase.auth.admin.listUsers();
  const found = existing?.users?.find((u) => u.email === user.email);

  if (found) {
    await supabase.from("profiles").upsert({
      id: found.id,
      email: user.email,
      name: user.name,
      role: user.role,
      bank_id_verified: user.role === "MANAGER",
    });
    return found.id;
  }

  const { data, error } = await supabase.auth.admin.createUser({
    email: user.email,
    password: user.password,
    email_confirm: true,
    user_metadata: { name: user.name, role: user.role },
  });

  if (error || !data.user) {
    console.error(`   ❌ ${user.email}:`, error?.message ?? "okänt fel");
    return null;
  }

  await supabase.from("profiles").upsert({
    id: data.user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    bank_id_verified: user.role === "MANAGER",
  });

  console.log(`   ✅ ${user.email} / ${user.password} (${user.role})`);
  return data.user.id;
}

async function seedAcordPackage(coachId, viggoId, rubenId) {
  const orgNumber = "5591234567";

  await supabase.from("org_registry").upsert({
    org_number: orgNumber,
    name: "Acord Group AB",
    industry: "Försäkring & finans",
    employees: 45,
  });

  const { data: existingCompany } = await supabase
    .from("companies")
    .select("id")
    .eq("org_number", orgNumber)
    .maybeSingle();

  let companyId = existingCompany?.id;

  if (!companyId) {
    const { data: company } = await supabase
      .from("companies")
      .insert({
        org_number: orgNumber,
        name: "Acord Group AB",
        industry: "Försäkring & finans",
        employees: 45,
        seller_count: 2,
        avg_deal_value: 200000,
        close_rate: 21,
        sales_cycle_days: 60,
        created_by: coachId,
        logo: "AG",
        brand_color: "#1d4ed8",
        contact_name: "VD",
        contact_role: "VD",
      })
      .select("id")
      .single();
    companyId = company?.id;
  }

  if (!companyId) return;

  const { data: existingTeam } = await supabase
    .from("teams")
    .select("id")
    .eq("company_id", companyId)
    .eq("coach_id", coachId)
    .maybeSingle();

  let teamId = existingTeam?.id;

  if (!teamId) {
    const { data: team } = await supabase
      .from("teams")
      .insert({
        name: "Acord Group AB Team",
        company_id: companyId,
        coach_id: coachId,
        program: "Strategic Selling Mastery",
        target_meetings_weekly: 10,
        revenue_goal: 2000000,
        coach_notes: "Fokus på mötesbokning och avslut i Q3.",
      })
      .select("id")
      .single();
    teamId = team?.id;
  }

  if (!teamId) return;

  const roster = [
    { team_id: teamId, name: "Viggo", email: "viggo@test.com", profile_id: viggoId },
    { team_id: teamId, name: "Ruben", email: "ruben@test.com", profile_id: rubenId },
  ];

  for (const row of roster) {
    const { data: existing } = await supabase
      .from("team_roster")
      .select("id")
      .eq("team_id", teamId)
      .eq("name", row.name)
      .maybeSingle();

    if (!existing) {
      await supabase.from("team_roster").insert(row);
    } else {
      await supabase.from("team_roster").update({ profile_id: row.profile_id, email: row.email }).eq("id", existing.id);
    }

    if (row.profile_id) {
      await supabase.from("team_members").upsert({
        team_id: teamId,
        user_id: row.profile_id,
      });
    }
  }

  const sampleCustomers = [
    {
      seller_id: viggoId,
      company_name: "Nordic Insurance Partners",
      contact_name: "Lisa Berg",
      phase: 2,
      status: "Demo bokad",
      value: 200000,
      contract_months: 12,
    },
    {
      seller_id: rubenId,
      company_name: "Capital Risk AB",
      contact_name: "Marcus Holm",
      phase: 3,
      status: "Förhandling",
      value: 240000,
      contract_months: 12,
    },
  ];

  for (const customer of sampleCustomers) {
    const { count } = await supabase
      .from("customers")
      .select("*", { count: "exact", head: true })
      .eq("seller_id", customer.seller_id)
      .eq("company_name", customer.company_name);

    if (!count) {
      await supabase.from("customers").insert(customer);
    }
  }

  console.log("\n📦 Acord Group AB-paket klart (Viggo + Ruben)");
}

async function main() {
  console.log("\n🔌 Ansluter till Supabase...");

  const { error: connError } = await supabase.from("org_registry").select("count").limit(1);
  if (connError) {
    console.error("\n❌ Kunde inte ansluta:", connError.message);
    console.error("   Kör supabase/fresh-setup.sql + schema-v2.sql i SQL Editor först.");
    process.exit(1);
  }
  console.log("✅ Databas ansluten");

  console.log("\n👤 Skapar testkonton...");
  const ids = {};
  for (const user of testUsers) {
    ids[user.email] = await ensureUser(user);
  }

  if (ids["coach@test.com"] && ids["viggo@test.com"] && ids["ruben@test.com"]) {
    await seedAcordPackage(ids["coach@test.com"], ids["viggo@test.com"], ids["ruben@test.com"]);
  }

  console.log("\n🎉 Setup klar!");
  console.log("   Coach:  coach@test.com / test");
  console.log("   Säljare: viggo@test.com / test, ruben@test.com / test");
  console.log("   VD:     test@test.com / test\n");
}

main().catch(console.error);
