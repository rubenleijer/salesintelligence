"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { IconCalendar, IconChevronRight } from "@/components/icons";
import { createClient } from "@/lib/supabase/client";
import {
  computeSellerMetrics,
  CRM_PHASES,
  formatMeeting,
  getPhase,
  type SellerCustomer,
} from "@/lib/seller-crm";
import { formatCurrency } from "@/lib/utils";

export default function SellerDashboard() {
  const [name, setName] = useState("");
  const [customers, setCustomers] = useState<SellerCustomer[]>([]);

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
      .select("id, company_name, contact_name, contact_email, phase, status, value, next_meeting, updated_at")
      .eq("seller_id", user.id)
      .order("updated_at", { ascending: false });

    if (data) setCustomers(data);
  }

  const metrics = computeSellerMetrics(customers);
  const upcoming = customers
    .filter((c) => c.next_meeting && new Date(c.next_meeting).getTime() >= Date.now())
    .sort((a, b) => new Date(a.next_meeting!).getTime() - new Date(b.next_meeting!).getTime())
    .slice(0, 5);

  const phaseCounts = CRM_PHASES.map((phase) => ({
    ...phase,
    count: customers.filter((c) => c.phase === phase.id).length,
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 pb-8 md:px-8 md:pt-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[13px] font-medium uppercase tracking-wider text-[#86868b]">
            Översikt
          </p>
          <h1 className="text-[28px] font-bold tracking-tight text-[#1d1d1f] md:text-[36px]">
            Hej{name ? `, ${name}` : ""}
          </h1>
          <p className="mt-1 text-[15px] text-[#86868b]">
            Din pipeline och aktivitet i korthet.
          </p>
        </div>
        <Link
          href="/seller/crm"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#151414] px-6 py-3 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-[#2B328C]"
        >
          Öppna CRM
          <IconChevronRight className="h-4 w-4" />
        </Link>
      </header>

      <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Pipeline" value={formatCurrency(metrics.pipeline)} sub="aktiva affärer" />
        <StatCard label="Aktiva" value={String(metrics.active)} sub="i arbete" accent />
        <StatCard label="Avslutsfrekvens" value={`${metrics.closeRate}%`} sub="senaste perioden" />
        <StatCard label="Snittaffär" value={formatCurrency(metrics.avgDeal)} sub="stängda affärer" />
      </div>

      <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Totalt kunder" value={String(metrics.totalCustomers)} sub="i CRM" muted />
        <StatCard label="Stängda" value={String(metrics.closed)} sub={`${formatCurrency(metrics.wonValue)} värde`} muted />
        <StatCard label="Kommande möten" value={String(metrics.upcomingMeetings)} sub="bokade" muted />
        <StatCard
          label="CRM"
          value="→"
          sub="Hantera pipeline"
          href="/seller/crm"
          muted
        />
      </div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-black/[0.06] bg-white p-5 md:p-6">
          <h2 className="text-[17px] font-semibold text-[#1d1d1f]">Pipeline per fas</h2>
          <div className="mt-5 space-y-3">
            {phaseCounts.map((phase) => {
              const pct = metrics.totalCustomers
                ? Math.round((phase.count / metrics.totalCustomers) * 100)
                : 0;
              return (
                <div key={phase.id}>
                  <div className="mb-1 flex items-center justify-between text-[13px]">
                    <span className="flex items-center gap-2 font-medium text-[#1d1d1f]">
                      <span className={`h-2 w-2 rounded-full ${phase.dot}`} />
                      {phase.label}
                    </span>
                    <span className="text-[#86868b]">
                      {phase.count} · {pct}%
                    </span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-black/[0.04]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${pct}%`, backgroundColor: phase.accent }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-black/[0.06] bg-white p-5 md:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold text-[#1d1d1f]">Kommande möten</h2>
            <Link href="/seller/crm" className="text-[13px] font-medium text-[#2B328C]">
              Visa alla
            </Link>
          </div>
          {upcoming.length ? (
            <ul className="mt-4 divide-y divide-black/[0.04]">
              {upcoming.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/seller/crm/${c.id}`}
                    className="flex items-center justify-between gap-3 py-3.5 transition-colors hover:text-[#2B328C]"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-medium text-[#1d1d1f]">
                        {c.company_name}
                      </p>
                      <p className="text-[12px] text-[#86868b]">
                        {getPhase(c.phase).label} · {c.status}
                      </p>
                    </div>
                    <span className="flex shrink-0 items-center gap-1 text-[12px] font-medium text-[#ff9500]">
                      <IconCalendar className="h-3.5 w-3.5" />
                      {formatMeeting(c.next_meeting)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 text-[14px] text-[#86868b]">Inga bokade möten just nu.</p>
          )}
        </section>
      </div>

      {customers.length > 0 && (
        <section className="mt-6 rounded-2xl border border-black/[0.06] bg-white p-5 md:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[17px] font-semibold text-[#1d1d1f]">Senast uppdaterade</h2>
            <Link href="/seller/crm" className="text-[13px] font-medium text-[#2B328C]">
              Öppna CRM
            </Link>
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {customers.slice(0, 6).map((c) => {
              const phase = getPhase(c.phase);
              return (
                <Link
                  key={c.id}
                  href={`/seller/crm/${c.id}`}
                  className="rounded-xl border border-black/[0.04] p-4 transition-colors hover:border-[#2B328C]/25 hover:bg-[#2B328C]/[0.03]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-[#1d1d1f]">{c.company_name}</p>
                    <span
                      className="rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-white"
                      style={{ backgroundColor: phase.accent }}
                    >
                      {phase.label}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-[#86868b]">
                    {formatCurrency(c.value)} · {c.status}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {!customers.length && (
        <div className="mt-10 rounded-2xl border border-dashed border-black/[0.1] bg-white/70 p-12 text-center">
          <p className="text-[19px] font-semibold text-[#1d1d1f]">Välkommen till din pipeline</p>
          <p className="mx-auto mt-2 max-w-md text-[15px] leading-relaxed text-[#86868b]">
            Börja med att lägga till kunder i CRM:et. Dra dem mellan kolumner när affären
            utvecklas — precis som i Trello eller Notion.
          </p>
          <Link
            href="/seller/crm"
            className="mt-8 inline-flex rounded-full bg-[#151414] px-8 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#2B328C]"
          >
            Gå till CRM
          </Link>
        </div>
      )}
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  accent,
  muted,
  href,
}: {
  label: string;
  value: string;
  sub: string;
  accent?: boolean;
  muted?: boolean;
  href?: string;
}) {
  const inner = (
    <div
      className={`rounded-2xl border border-black/[0.06] p-4 md:p-5 ${
        muted ? "bg-[#fbfbfd]" : "bg-white"
      } ${href ? "transition-colors hover:border-[#2B328C]/25" : ""}`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#86868b]">
        {label}
      </p>
      <p
        className={`mt-1 text-[22px] font-bold md:text-[26px] ${
          accent ? "text-[#2B328C]" : "text-[#151414]"
        }`}
      >
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-[#aeaeb2]">{sub}</p>
    </div>
  );

  if (href) return <Link href={href}>{inner}</Link>;
  return inner;
}
