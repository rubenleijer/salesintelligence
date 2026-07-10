"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Package = {
  id: string;
  name: string;
  org_number: string;
  industry: string | null;
  avg_deal_value: number;
  close_rate: number;
  seller_count: number;
  sales_cycle_days: number;
  brand_color: string;
  program: string | null;
  target_meetings_weekly: number;
  description: string | null;
};

type SellerSlot = { name: string; email: string };

const steps = ["Paket", "Företag", "Team & mål", "Säljare", "Klart"];

export default function CoachSetupPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [packages, setPackages] = useState<Package[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<Package | null>(null);
  const [orgNumber, setOrgNumber] = useState("");
  const [orgResult, setOrgResult] = useState<{ name: string; industry: string; employees: number } | null>(null);
  const [form, setForm] = useState({
    teamName: "",
    sellerCount: 2,
    avgDealValue: 200000,
    closeRate: 21,
    salesCycleDays: 60,
    program: "Strategic Selling Mastery",
    targetMeetingsWeekly: 10,
    revenueGoal: 0,
    coachNotes: "",
    contactName: "",
    contactRole: "VD",
  });
  const [sellers, setSellers] = useState<SellerSlot[]>([
    { name: "Viggo", email: "" },
    { name: "Ruben", email: "" },
  ]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadPackages();
  }, []);

  async function loadPackages() {
    const supabase = createClient();
    const { data } = await supabase.from("company_packages").select("*");
    if (data?.length) {
      setPackages(data);
      applyPackage(data[0]);
      setSelectedPackage(data[0]);
    }
  }

  function applyPackage(pkg: Package) {
    setOrgNumber(pkg.org_number);
    setOrgResult({ name: pkg.name, industry: pkg.industry ?? "", employees: 45 });
    setForm((f) => ({
      ...f,
      teamName: `${pkg.name} Team`,
      sellerCount: pkg.seller_count,
      avgDealValue: pkg.avg_deal_value,
      closeRate: pkg.close_rate,
      salesCycleDays: pkg.sales_cycle_days,
      program: pkg.program ?? f.program,
      targetMeetingsWeekly: pkg.target_meetings_weekly,
    }));
    setSellers(
      Array.from({ length: pkg.seller_count }, (_, i) => ({
        name: i === 0 ? "Viggo" : i === 1 ? "Ruben" : `Säljare ${i + 1}`,
        email: "",
      }))
    );
  }

  async function lookupOrg() {
    const res = await fetch(`/api/org?number=${orgNumber.replace(/\D/g, "")}`);
    if (res.ok) setOrgResult(await res.json());
    else setOrgResult(null);
  }

  function updateSellerCount(count: number) {
    setForm({ ...form, sellerCount: count });
    setSellers((prev) => {
      const next = [...prev];
      while (next.length < count) next.push({ name: "", email: "" });
      return next.slice(0, count);
    });
  }

  async function handleSubmit() {
    if (!orgResult) return;
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      setError("Du måste vara inloggad.");
      setLoading(false);
      return;
    }

    const cleaned = orgNumber.replace(/\D/g, "");

    const { data: company, error: companyError } = await supabase
      .from("companies")
      .insert({
        org_number: cleaned,
        name: orgResult.name,
        industry: orgResult.industry,
        employees: orgResult.employees,
        seller_count: form.sellerCount,
        avg_deal_value: form.avgDealValue,
        close_rate: form.closeRate,
        sales_cycle_days: form.salesCycleDays,
        contact_name: form.contactName || null,
        contact_role: form.contactRole || null,
        created_by: user.id,
        logo: orgResult.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
        brand_color: selectedPackage?.brand_color ?? "#5856d6",
      })
      .select("id")
      .single();

    if (companyError || !company) {
      setError(companyError?.message ?? "Kunde inte skapa företag.");
      setLoading(false);
      return;
    }

    const { data: team, error: teamError } = await supabase
      .from("teams")
      .insert({
        name: form.teamName || `${orgResult.name} Team`,
        company_id: company.id,
        coach_id: user.id,
        program: form.program,
        target_meetings_weekly: form.targetMeetingsWeekly,
        revenue_goal: form.revenueGoal,
        coach_notes: form.coachNotes || null,
      })
      .select("id")
      .single();

    if (teamError || !team) {
      setError(teamError?.message ?? "Kunde inte skapa team.");
      setLoading(false);
      return;
    }

    const rosterRows = sellers
      .filter((s) => s.name.trim())
      .map((s) => ({
        team_id: team.id,
        name: s.name.trim(),
        email: s.email.trim() || null,
      }));

    if (rosterRows.length) {
      await supabase.from("team_roster").insert(rosterRows);
    }

    for (const seller of sellers.filter((s) => s.email.trim())) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("id")
        .eq("email", seller.email.trim().toLowerCase())
        .maybeSingle();

      if (profile) {
        await supabase.from("team_members").upsert({
          team_id: team.id,
          user_id: profile.id,
        });
        await supabase
          .from("team_roster")
          .update({ profile_id: profile.id })
          .eq("team_id", team.id)
          .eq("name", seller.name.trim());
      }
    }

    router.push(`/coach/teams/${team.id}`);
    router.refresh();
  }

  return (
    <div className="mx-auto max-w-2xl px-5 py-10">
      <h1 className="text-[32px] font-semibold tracking-tight text-[#1d1d1f]">
        Konfigurera ditt första team
      </h1>
      <p className="mt-1 text-[15px] text-[#86868b]">
        Anslut ett kundföretag och lägg in all data som är viktig för uppföljningen.
      </p>

      <div className="mt-8 flex gap-2">
        {steps.map((label, i) => (
          <div
            key={label}
            className={`h-1 flex-1 rounded-full ${i <= step ? "bg-[#0071e3]" : "bg-black/[0.06]"}`}
          />
        ))}
      </div>

      <div className="mt-8 space-y-6">
        {step === 0 && (
          <div className="space-y-3">
            <p className="text-[15px] font-medium text-[#1d1d1f]">Välj företagspaket</p>
            {packages.map((pkg) => (
              <button
                key={pkg.id}
                type="button"
                onClick={() => {
                  setSelectedPackage(pkg);
                  applyPackage(pkg);
                }}
                className={`w-full rounded-2xl border p-5 text-left transition-colors ${
                  selectedPackage?.id === pkg.id
                    ? "border-[#0071e3] bg-[#0071e3]/5"
                    : "border-black/[0.08] bg-white hover:border-black/[0.12]"
                }`}
              >
                <p className="text-[17px] font-semibold text-[#1d1d1f]">{pkg.name}</p>
                <p className="mt-1 text-[13px] text-[#86868b]">{pkg.description}</p>
                <p className="mt-2 text-[13px] text-[#1d1d1f]">
                  {pkg.avg_deal_value.toLocaleString("sv-SE")} kr · {pkg.close_rate}% avslut ·{" "}
                  {pkg.seller_count} säljare
                </p>
              </button>
            ))}
            {!packages.length && (
              <p className="text-[13px] text-[#86868b]">
                Inga paket hittades. Kör schema-v2.sql i Supabase eller fortsätt manuellt.
              </p>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <input
                value={orgNumber}
                onChange={(e) => setOrgNumber(e.target.value)}
                placeholder="559123-4567"
                className="flex-1 rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
              />
              <button
                type="button"
                onClick={lookupOrg}
                className="rounded-xl bg-black/[0.04] px-4 text-[13px] font-medium"
              >
                Sök
              </button>
            </div>
            {orgResult && (
              <div className="rounded-xl bg-[#0071e3]/5 p-4">
                <p className="font-semibold text-[#1d1d1f]">{orgResult.name}</p>
                <p className="text-[13px] text-[#86868b]">{orgResult.industry}</p>
              </div>
            )}
            <Input
              label="Kontaktperson (VD)"
              value={form.contactName}
              onChange={(v) => setForm({ ...form, contactName: v })}
            />
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <Input label="Teamnamn" value={form.teamName} onChange={(v) => setForm({ ...form, teamName: v })} />
            <Input label="Utbildningsprogram" value={form.program} onChange={(v) => setForm({ ...form, program: v })} />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input label="Snitt affär (kr/år)" type="number" value={form.avgDealValue} onChange={(v) => setForm({ ...form, avgDealValue: +v })} />
              <Input label="Avslutsfrekvens (%)" type="number" value={form.closeRate} onChange={(v) => setForm({ ...form, closeRate: +v })} />
              <Input label="Möten/vecka (mål)" type="number" value={form.targetMeetingsWeekly} onChange={(v) => setForm({ ...form, targetMeetingsWeekly: +v })} />
              <Input label="Omsättningsmål (kr)" type="number" value={form.revenueGoal} onChange={(v) => setForm({ ...form, revenueGoal: +v })} />
              <Input label="Säljcykel (dagar)" type="number" value={form.salesCycleDays} onChange={(v) => setForm({ ...form, salesCycleDays: +v })} />
              <Input label="Antal säljare" type="number" value={form.sellerCount} onChange={(v) => updateSellerCount(+v)} />
            </div>
            <div>
              <label className="text-[13px] font-medium text-[#86868b]">Coach-anteckningar</label>
              <textarea
                value={form.coachNotes}
                onChange={(e) => setForm({ ...form, coachNotes: e.target.value })}
                rows={3}
                className="mt-1 w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
                placeholder="Vad är viktigt att följa upp för det här teamet?"
              />
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <p className="text-[15px] text-[#86868b]">
              Lägg till säljarna i teamet. E-post kopplar automatiskt om kontot finns.
            </p>
            {sellers.map((seller, i) => (
              <div key={i} className="grid gap-3 rounded-xl border border-black/[0.06] p-4 sm:grid-cols-2">
                <Input
                  label={`Säljare ${i + 1} — namn`}
                  value={seller.name}
                  onChange={(v) => {
                    const next = [...sellers];
                    next[i] = { ...next[i], name: v };
                    setSellers(next);
                  }}
                />
                <Input
                  label="E-post (valfritt)"
                  value={seller.email}
                  onChange={(v) => {
                    const next = [...sellers];
                    next[i] = { ...next[i], email: v };
                    setSellers(next);
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {step === 4 && (
          <div className="rounded-2xl border border-black/[0.06] bg-white p-6">
            <h2 className="text-[21px] font-semibold text-[#1d1d1f]">{orgResult?.name}</h2>
            <p className="mt-1 text-[15px] text-[#86868b]">{form.teamName}</p>
            <dl className="mt-6 grid gap-3 text-[14px] sm:grid-cols-2">
              <SummaryItem label="Snittaffär" value={`${form.avgDealValue.toLocaleString("sv-SE")} kr`} />
              <SummaryItem label="Avslut" value={`${form.closeRate}%`} />
              <SummaryItem label="Möten/vecka" value={String(form.targetMeetingsWeekly)} />
              <SummaryItem label="Säljare" value={String(form.sellerCount)} />
            </dl>
            <p className="mt-4 text-[13px] text-[#86868b]">
              Säljare: {sellers.map((s) => s.name).filter(Boolean).join(", ")}
            </p>
          </div>
        )}

        {error && <p className="text-[13px] text-[#ff3b30]">{error}</p>}

        <div className="flex gap-3 pt-2">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="rounded-xl border border-black/[0.08] px-5 py-3 text-[15px] font-medium"
            >
              Tillbaka
            </button>
          )}
          {step < steps.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              disabled={step === 1 && !orgResult}
              className="flex-1 rounded-xl bg-[#0071e3] py-3 text-[15px] font-medium text-white disabled:opacity-40"
            >
              Nästa
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={loading || !orgResult}
              className="flex-1 rounded-xl bg-[#0071e3] py-3 text-[15px] font-medium text-white disabled:opacity-40"
            >
              {loading ? "Skapar..." : "Skapa team"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Input({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="text-[13px] font-medium text-[#86868b]">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
      />
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[#86868b]">{label}</dt>
      <dd className="font-semibold text-[#1d1d1f]">{value}</dd>
    </div>
  );
}
