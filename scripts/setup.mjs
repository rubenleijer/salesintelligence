/**
 * Skapar testkonton i Supabase Auth.
 * Kräver SUPABASE_SERVICE_ROLE_KEY i .env.local
 *
 * Kör: npm run setup
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";

// Ladda .env.local manuellt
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
  console.error("\n❌ Saknar miljövariabler i .env.local:");
  console.error("   NEXT_PUBLIC_SUPABASE_URL");
  console.error("   SUPABASE_SERVICE_ROLE_KEY");
  console.error("\nHitta dem i Supabase Dashboard → Settings → API\n");
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

const testUsers = [
  { email: "coach@test.com", password: "test", name: "Anna Lindqvist", role: "COACH" },
  { email: "test@test.com", password: "test", name: "Henrik Svensson", role: "MANAGER" },
  { email: "seller@test.com", password: "test", name: "Erik Johansson", role: "SELLER" },
];

async function main() {
  console.log("\n🔌 Ansluter till Supabase...");

  // Testa anslutning
  const { error: connError } = await supabase.from("org_registry").select("count").limit(1);
  if (connError) {
    console.error("\n❌ Kunde inte ansluta till databasen.");
    console.error("   Har du kört supabase/setup.sql i SQL Editor?");
    console.error("   Fel:", connError.message);
    process.exit(1);
  }
  console.log("✅ Databas ansluten");

  // Skapa testkonton
  console.log("\n👤 Skapar testkonton...");
  for (const user of testUsers) {
    const { data: existing } = await supabase.auth.admin.listUsers();
    const found = existing?.users?.find((u) => u.email === user.email);

    if (found) {
      // Uppdatera profil
      await supabase.from("profiles").upsert({
        id: found.id,
        email: user.email,
        name: user.name,
        role: user.role,
        bank_id_verified: user.role === "MANAGER",
      });
      console.log(`   ↳ ${user.email} finns redan — profil uppdaterad`);
      continue;
    }

    const { data, error } = await supabase.auth.admin.createUser({
      email: user.email,
      password: user.password,
      email_confirm: true,
      user_metadata: { name: user.name, role: user.role },
    });

    if (error) {
      console.error(`   ❌ ${user.email}: ${error.message}`);
    } else if (data.user) {
      await supabase.from("profiles").upsert({
        id: data.user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        bank_id_verified: user.role === "MANAGER",
      });
      console.log(`   ✅ ${user.email} / ${user.password} (${user.role})`);
    }
  }

  // Skapa exempel-CRM för säljare
  const { data: sellerProfile } = await supabase
    .from("profiles")
    .select("id")
    .eq("email", "seller@test.com")
    .single();

  if (sellerProfile) {
    const { count } = await supabase
      .from("customers")
      .select("*", { count: "exact", head: true })
      .eq("seller_id", sellerProfile.id);

    if (!count) {
      await supabase.from("customers").insert([
        {
          seller_id: sellerProfile.id,
          company_name: "Acme Industries",
          contact_name: "Johan Persson",
          phase: 2,
          status: "Demo bokad",
          value: 320000,
          contract_months: 12,
        },
        {
          seller_id: sellerProfile.id,
          company_name: "Nordic Retail",
          contact_name: "Per Andersson",
          phase: 4,
          status: "Avslutad",
          value: 450000,
          contract_months: 24,
          closed_at: new Date().toISOString(),
        },
      ]);
      console.log("\n📋 Exempel-CRM skapat för säljare");
    }
  }

  console.log("\n🎉 Setup klar! Starta appen med: npm run dev");
  console.log("   Logga in på http://localhost:3000/login\n");
}

main().catch(console.error);
