"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function NewCompanyPage() {
  const router = useRouter();
  const [orgNumber, setOrgNumber] = useState("");
  const [orgResult, setOrgResult] = useState<{ name: string; industry: string; employees: number } | null>(null);
  const [form, setForm] = useState({
    sellerCount: 4,
    avgDealValue: 250000,
    closeRate: 20,
    salesCycleDays: 45,
    program: "Strategic Selling Mastery",
    teamName: "",
  });
  const [loading, setLoading] = useState(false);

  async function lookupOrg() {
    const res = await fetch(`/api/org?number=${orgNumber.replace(/\D/g, "")}`);
    if (res.ok) setOrgResult(await res.json());
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!orgResult) return;
    setLoading(true);

    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const cleaned = orgNumber.replace(/\D/g, "");

    const { data: company } = await supabase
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
        created_by: user.id,
        logo: orgResult.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
      })
      .select("id")
      .single();

    if (company) {
      await supabase.from("teams").insert({
        name: form.teamName || `${orgResult.name} Team`,
        company_id: company.id,
        coach_id: user.id,
        program: form.program,
      });
    }

    router.push("/coach");
  }

  return (
    <div className="mx-auto max-w-lg px-5 py-10">
      <h1 className="text-[28px] font-semibold text-[#1d1d1f]">Lägg till kundföretag</h1>
      <p className="mt-1 text-[15px] text-[#86868b]">
        Sök org.nummer — data hämtas från molndatabasen
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        <div className="flex gap-2">
          <input
            value={orgNumber}
            onChange={(e) => setOrgNumber(e.target.value)}
            placeholder="556123-4567"
            className="flex-1 rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]"
          />
          <button type="button" onClick={lookupOrg} className="rounded-xl bg-black/[0.04] px-4 text-[13px] font-medium">
            Sök
          </button>
        </div>

        {orgResult && (
          <div className="rounded-xl bg-[#0071e3]/5 p-4">
            <p className="font-semibold text-[#1d1d1f]">{orgResult.name}</p>
            <p className="text-[13px] text-[#86868b]">{orgResult.industry}</p>
          </div>
        )}

        <Input label="Teamnamn" value={form.teamName} onChange={(v) => setForm({ ...form, teamName: v })} />
        <Input label="Antal säljare" type="number" value={form.sellerCount} onChange={(v) => setForm({ ...form, sellerCount: +v })} />
        <Input label="Snitt affär (kr)" type="number" value={form.avgDealValue} onChange={(v) => setForm({ ...form, avgDealValue: +v })} />
        <Input label="Avslutsfrekvens (%)" type="number" value={form.closeRate} onChange={(v) => setForm({ ...form, closeRate: +v })} />
        <Input label="Säljcykel (dagar)" type="number" value={form.salesCycleDays} onChange={(v) => setForm({ ...form, salesCycleDays: +v })} />
        <Input label="Utbildningsprogram" value={form.program} onChange={(v) => setForm({ ...form, program: v })} />

        <button type="submit" disabled={!orgResult || loading} className="w-full rounded-xl bg-[#0071e3] py-3 text-[15px] font-medium text-white disabled:opacity-40">
          {loading ? "Sparar..." : "Skapa företag & team"}
        </button>
      </form>
    </div>
  );
}

function Input({ label, value, onChange, type = "text" }: { label: string; value: string | number; onChange: (v: string) => void; type?: string }) {
  return (
    <div>
      <label className="text-[13px] font-medium text-[#86868b]">{label}</label>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]" />
    </div>
  );
}
