"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { RegisterForm } from "../coach/page";

type OrgResult = {
  orgNumber: string;
  name: string;
  industry: string;
  employees: number;
};

export default function RegisterManagerPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [orgNumber, setOrgNumber] = useState("");
  const [orgResult, setOrgResult] = useState<OrgResult | null>(null);
  const [bankIdVerified, setBankIdVerified] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);

  async function lookupOrg() {
    const cleaned = orgNumber.replace(/\D/g, "");
    if (cleaned.length < 10) return;

    const res = await fetch(`/api/org?number=${cleaned}`);
    if (res.ok) {
      setOrgResult(await res.json());
      setError("");
    } else {
      setOrgResult(null);
      setError("Företag hittades inte i registret");
    }
  }

  async function verifyBankId() {
    setVerifying(true);
    // Simulerar BankID — i produktion kopplas till BankID API via molntjänst
    await new Promise((r) => setTimeout(r, 2000));
    setBankIdVerified(true);
    setVerifying(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!orgResult || !bankIdVerified) {
      setError("Verifiera org.nummer och BankID först");
      return;
    }

    setLoading(true);
    setError("");

    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.toLowerCase(),
      password,
      options: { data: { name, role: "MANAGER" } },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      await supabase.from("profiles").update({
        role: "MANAGER",
        name,
        bank_id_verified: true,
      }).eq("id", data.user.id);

      // Koppla till företag eller skapa om det inte finns
      const { data: existing } = await supabase
        .from("companies")
        .select("id")
        .eq("org_number", orgResult.orgNumber)
        .single();

      let companyId = existing?.id;

      if (!companyId) {
        const { data: newCompany } = await supabase
          .from("companies")
          .insert({
            org_number: orgResult.orgNumber,
            name: orgResult.name,
            industry: orgResult.industry,
            employees: orgResult.employees,
          })
          .select("id")
          .single();
        companyId = newCompany?.id;
      }

      if (companyId) {
        await supabase.from("company_access").insert({
          user_id: data.user.id,
          company_id: companyId,
          verified: true,
        });
      }
    }

    router.push("/admin");
  }

  return (
    <RegisterForm
      title="VD / Säljchef"
      subtitle="Verifiera att du är firmatecknare för bolaget"
      name={name}
      setName={setName}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      error={error}
      loading={loading}
      onSubmit={handleSubmit}
    >
      <div className="mt-6 space-y-4">
        <div>
          <label className="text-[13px] font-medium text-[#86868b]">Organisationsnummer</label>
          <div className="mt-1 flex gap-2">
            <input
              value={orgNumber}
              onChange={(e) => setOrgNumber(e.target.value)}
              placeholder="556123-4567"
              className="flex-1 rounded-xl border border-black/[0.08] bg-white px-4 py-3 text-[15px] outline-none focus:border-[#0071e3]"
            />
            <button
              type="button"
              onClick={lookupOrg}
              className="rounded-xl bg-black/[0.04] px-4 text-[13px] font-medium"
            >
              Sök
            </button>
          </div>
        </div>

        {orgResult && (
          <div className="rounded-xl bg-[#34c759]/10 p-4">
            <p className="text-[15px] font-semibold text-[#1d1d1f]">{orgResult.name}</p>
            <p className="text-[13px] text-[#86868b]">
              {orgResult.industry} · {orgResult.employees} anställda
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={verifyBankId}
          disabled={!orgResult || bankIdVerified || verifying}
          className="w-full rounded-xl border-2 border-[#0071e3] py-3 text-[15px] font-medium text-[#0071e3] disabled:opacity-40"
        >
          {bankIdVerified
            ? "BankID verifierat"
            : verifying
              ? "Öppnar BankID..."
              : "Verifiera med BankID"}
        </button>
      </div>
    </RegisterForm>
  );
}
