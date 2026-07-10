/**
 * Kör setup.sql mot Supabase Postgres.
 * Kräver SUPABASE_DB_PASSWORD i .env.local
 * Valfritt: DATABASE_URL eller SUPABASE_DB_HOST
 */
import { readFileSync, existsSync } from "fs";
import { resolve } from "path";
import pg from "pg";

const envPath = resolve(process.cwd(), ".env.local");
if (existsSync(envPath)) {
  for (const line of readFileSync(envPath, "utf8").split("\n")) {
    const [key, ...rest] = line.split("=");
    if (key && rest.length && !key.startsWith("#")) {
      process.env[key.trim()] = rest.join("=").trim();
    }
  }
}

const ref = "oyqyqhmqqdmhyhgwbrja";
const password = process.env.SUPABASE_DB_PASSWORD;

if (!password) {
  console.error("❌ SUPABASE_DB_PASSWORD saknas i .env.local");
  console.error("   Hitta det i Supabase → Settings → Database → Database password");
  process.exit(1);
}

const sql = readFileSync(resolve(process.cwd(), "supabase/setup.sql"), "utf8");

function buildCandidates() {
  if (process.env.DATABASE_URL) {
    return [{ label: "DATABASE_URL", connectionString: process.env.DATABASE_URL }];
  }

  const hosts = [];
  if (process.env.SUPABASE_DB_HOST) {
    hosts.push(process.env.SUPABASE_DB_HOST);
  }

  const regions = [
    "eu-central-1",
    "eu-north-1",
    "eu-west-1",
    "eu-west-2",
    "eu-west-3",
    "us-east-1",
    "us-west-1",
    "ap-southeast-1",
  ];

  for (const region of regions) {
    hosts.push(`aws-0-${region}.pooler.supabase.com`);
    hosts.push(`aws-${region}.pooler.supabase.com`);
  }

  hosts.push(`db.${ref}.supabase.co`);

  const candidates = [];
  for (const host of hosts) {
    const isDirect = host.startsWith("db.");
    const user = isDirect ? "postgres" : `postgres.${ref}`;

    candidates.push({
      label: `${host}:5432 (session)`,
      config: { host, port: 5432, database: "postgres", user, password, ssl: { rejectUnauthorized: false } },
    });

    if (!isDirect) {
      candidates.push({
        label: `${host}:6543 (transaction)`,
        config: { host, port: 6543, database: "postgres", user, password, ssl: { rejectUnauthorized: false } },
      });
    }
  }

  return candidates;
}

async function connect() {
  const candidates = buildCandidates();

  for (const candidate of candidates) {
    const client = candidate.connectionString
      ? new pg.Client({ connectionString: candidate.connectionString, ssl: { rejectUnauthorized: false } })
      : new pg.Client(candidate.config);

    try {
      await client.connect();
      await client.query("select 1");
      console.log(`✅ Ansluten via ${candidate.label}`);
      return client;
    } catch (err) {
      console.log(`   ↳ ${candidate.label}: ${err.message.split("\n")[0]}`);
      try {
        await client.end();
      } catch {
        // ignore
      }
    }
  }

  throw new Error(
    "Kunde inte ansluta. Lägg till DATABASE_URL eller SUPABASE_DB_HOST i .env.local (från Supabase → Connect)."
  );
}

async function main() {
  console.log("🔌 Ansluter till databasen...");
  const client = await connect();
  console.log("📦 Kör setup.sql...");
  await client.query(sql);
  console.log("✅ Schema och testdata klart!");
  await client.end();
}

main().catch((err) => {
  console.error("❌ Fel:", err.message);
  process.exit(1);
});
