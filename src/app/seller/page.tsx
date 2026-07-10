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

export default function SellerDashboard() {
  const [name, setName] = useState("");
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [metrics, setMetrics] = useState({ closeRate: 0, avgDeal: 0, pipeline: 0, active: 0 });

  useEffect(() => {
    load();
  }, []);

  async function load() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from("profiles")
      .select("name")
      .eq("id", user.id)
      .single();
    if (profile?.name) setName(profile.name.split(" ")[0]);

    const { data } = await supabase
      .from("customers")
      .select("id, company_name, contact_name, phase, status, value, next_meeting")
      .eq("seller_id", user.id)
      .order("updated_at", { ascending: false });

    if (!data) return;
    setCustomers(data);

    const closed = data.filter((c) => c.phase === 4);
    const meetings = data.filter((c) => c.phase >= 2).length;
    const closeRate = meetings > 0 ? Math.round((closed.length / meetings) * 100) : 0;
    const avgDeal =
      closed.length > 0
        ? Math.round(closed.reduce((a, c) => a + c.value, 0) / closed.length)
        : 0;
    const pipeline = data.filter((c) => c.phase < 4).reduce((a, c) => a + c.value, 0);
    const active = data.filter((c) => c.phase > 0 && c.phase < 4).length;

    setMetrics({ closeRate, avgDeal, pipeline, active });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 md:px-8 md:pt-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[13px] text-[#86868b]">Säljdashboard</p>
          <h1 className="text-[28px] font-bold tracking-tight text-[#1d1d1f] md:text-[32px]">
            Hej{name ? `, ${name}` : ""}
          </h1>
        </div>
        <Link
          href="/seller/crm/new"
          className="inline-flex items-center justify-center rounded-full bg-[#5856d6] px-5 py-2.5 text-[14px] font-semibold text-white shadow-sm hover:bg-[#4f4ed8]"
        >
          + Ny kund
        </Link>
      </header>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard label="Pipeline" value={formatCurrency(metrics.pipeline)} />
        <MetricCard label="Aktiva affärer" value={String(metrics.active)} />
        <MetricCard label="Avslut" value={`${metrics.closeRate}%`} />
        <MetricCard label="Snittaffär" value={formatCurrency(metrics.avgDeal)} />
      </div>

      {/* Desktop kanban */}
      <div className="mt-8 hidden gap-4 lg:grid lg:grid-cols-5">
        {phases.map((phase) => {
          const items = customers.filter((c) => c.phase === phase.n);
          return (
            <div key={phase.n} className="min-w-0">
              <div className="mb-3 flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${phase.color}`} />
                <span className="text-[13px] font-semibold text-[#1d1d1f]">{phase.label}</span>
                <span className="text-[11px] text-[#aeaeb2]">({items.length})</span>
              </div>
              <div className="space-y-2">
                {items.map((c) => (
                  <CustomerCard key={c.id} customer={c} />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile list */}
      <div className="mt-8 space-y-5 lg:hidden">
        {phases.map((phase) => {
          const items = customers.filter((c) => c.phase === phase.n);
          if (!items.length && phase.n < 4) return null;
          return (
            <section key={phase.n}>
              <div className="mb-2 flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${phase.color}`} />
                <span className="text-[13px] font-semibold">{phase.label}</span>
                <span className="text-[11px] text-[#aeaeb2]">({items.length})</span>
              </div>
              <div className="space-y-2">
                {items.map((c) => (
                  <CustomerCard key={c.id} customer={c} />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      {!customers.length && (
        <div className="mt-12 rounded-2xl border border-dashed border-black/[0.1] bg-white/60 p-10 text-center">
          <p className="text-[17px] font-medium text-[#1d1d1f]">Inga kunder ännu</p>
          <p className="mt-2 text-[15px] text-[#86868b]">
            Lägg till din första kund för att börja bygga din pipeline.
          </p>
          <Link
            href="/seller/crm/new"
            className="mt-6 inline-flex rounded-full bg-[#5856d6] px-6 py-2.5 text-[14px] font-semibold text-white"
          >
            Skapa första kunden
          </Link>
        </div>
      )}
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: string }) {
  return (
    <div
      className="rounded-2xl bg-white p-4 md:p-5"
      style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#86868b]">
        {label}
      </p>
      <p className="mt-1 text-[22px] font-bold text-[#5856d6] md:text-[24px]">{value}</p>
    </div>
  );
}

function CustomerCard({ customer }: { customer: Customer }) {
  return (
    <Link
      href={`/seller/crm/${customer.id}`}
      className="block rounded-2xl bg-white p-4 transition-shadow hover:shadow-md"
      style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="text-[15px] font-semibold text-[#1d1d1f]">{customer.company_name}</p>
        <p className="shrink-0 text-[13px] font-bold text-[#5856d6]">
          {formatCurrency(customer.value)}
        </p>
      </div>
      <p className="mt-1 text-[13px] text-[#86868b]">
        {customer.contact_name ?? "—"} · {customer.status}
      </p>
    </Link>
  );
}
