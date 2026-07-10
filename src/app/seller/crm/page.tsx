"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency } from "@/lib/utils";

type Customer = {
  id: string;
  company_name: string;
  contact_name: string | null;
  phase: number;
  status: string;
  value: number;
  next_meeting: string | null;
};

const phases = [
  { n: 0, label: "Lead", color: "bg-[#aeaeb2]" },
  { n: 1, label: "Kvalificerad", color: "bg-[#0071e3]" },
  { n: 2, label: "Demo", color: "bg-[#5856d6]" },
  { n: 3, label: "Förhandling", color: "bg-[#ff9500]" },
  { n: 4, label: "Stängd", color: "bg-[#34c759]" },
];

export default function CrmPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [metrics, setMetrics] = useState({ closeRate: 0, avgDeal: 0, auto: true });

  useEffect(() => {
    loadCustomers();
  }, []);

  async function loadCustomers() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("customers")
      .select("*")
      .eq("seller_id", user.id)
      .order("updated_at", { ascending: false });

    if (data) {
      setCustomers(data);
      const closed = data.filter((c) => c.phase === 4);
      const totalMeetings = data.filter((c) => c.phase >= 2).length;
      const autoCloseRate = totalMeetings > 0 ? Math.round((closed.length / totalMeetings) * 100) : 0;
      const autoAvg = closed.length > 0
        ? Math.round(closed.reduce((a, c) => a + c.value, 0) / closed.length)
        : 0;
      setMetrics({ closeRate: autoCloseRate, avgDeal: autoAvg, auto: true });
    }
  }

  return (
    <div className="mx-auto max-w-lg px-5 pt-6">
      <div className="flex items-center justify-between">
        <h1 className="text-[28px] font-bold tracking-tight text-[#1d1d1f]">CRM</h1>
        <Link
          href="/seller/crm/new"
          className="rounded-full bg-[#5856d6] px-4 py-2 text-[13px] font-semibold text-white"
        >
          + Kund
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-white p-4" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#86868b]">
            Avslutsfrekvens
          </p>
          <p className="mt-1 text-[24px] font-bold text-[#5856d6]">{metrics.closeRate}%</p>
          <p className="text-[10px] text-[#aeaeb2]">Beräknas automatiskt</p>
        </div>
        <div className="rounded-2xl bg-white p-4" style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#86868b]">
            Snittaffär
          </p>
          <p className="mt-1 text-[24px] font-bold text-[#5856d6]">
            {formatCurrency(metrics.avgDeal)}
          </p>
          <p className="text-[10px] text-[#aeaeb2]">Baserat på stängda affärer</p>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        {phases.map((phase) => {
          const phaseCustomers = customers.filter((c) => c.phase === phase.n);
          if (phaseCustomers.length === 0 && phase.n < 4) return null;

          return (
            <div key={phase.n}>
              <div className="mb-2 flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${phase.color}`} />
                <span className="text-[13px] font-semibold text-[#1d1d1f]">
                  Fas {phase.n}: {phase.label}
                </span>
                <span className="text-[11px] text-[#aeaeb2]">({phaseCustomers.length})</span>
              </div>
              <div className="space-y-2">
                {phaseCustomers.map((c) => (
                  <Link
                    key={c.id}
                    href={`/seller/crm/${c.id}`}
                    className="block rounded-2xl bg-white p-4 transition-shadow hover:shadow-md"
                    style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-[15px] font-semibold text-[#1d1d1f]">{c.company_name}</p>
                      <p className="text-[13px] font-bold text-[#5856d6]">
                        {formatCurrency(c.value)}
                      </p>
                    </div>
                    <p className="mt-0.5 text-[13px] text-[#86868b]">
                      {c.contact_name ?? "—"} · {c.status}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
