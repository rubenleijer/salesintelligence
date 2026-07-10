"use client";

import { useCallback, useEffect, useState } from "react";
import { AddCustomerModal } from "@/components/seller/AddCustomerModal";
import { CrmBoard } from "@/components/seller/CrmBoard";
import { createClient } from "@/lib/supabase/client";
import {
  computeSellerMetrics,
  CRM_PHASES,
  defaultStatusForPhase,
  phaseHasStatus,
  type SellerCustomer,
} from "@/lib/seller-crm";
import { formatCurrency } from "@/lib/utils";

export default function CrmPage() {
  const [customers, setCustomers] = useState<SellerCustomer[]>([]);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("customers")
      .select("id, company_name, contact_name, contact_email, phase, status, value, next_meeting, updated_at")
      .eq("seller_id", user.id)
      .order("updated_at", { ascending: false });

    if (data) setCustomers(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDrop(customerId: string, phase: number) {
    const customer = customers.find((c) => c.id === customerId);
    if (!customer || customer.phase === phase) return;

    const defaultStatus = defaultStatusForPhase(phase);

    setCustomers((prev) =>
      prev.map((c) =>
        c.id === customerId
          ? { ...c, phase, status: defaultStatusForPhase(phase, c.status) }
          : c
      )
    );

    const supabase = createClient();
    const updates: Record<string, unknown> = {
      phase,
      updated_at: new Date().toISOString(),
    };
    if (!phaseHasStatus(phase, customer.status)) {
      updates.status = defaultStatus;
    }
    if (phase === 4 && !customer.status.includes("Vunnen")) {
      updates.status = "Vunnen";
      updates.closed_at = new Date().toISOString();
    }

    await supabase.from("customers").update(updates).eq("id", customerId);
  }

  const metrics = computeSellerMetrics(customers);

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-[#86868b]">
        Laddar CRM...
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-8rem)] flex-col px-4 pt-5 md:px-8 md:pt-6">
      <header className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-[13px] font-medium uppercase tracking-wider text-[#86868b]">CRM</p>
          <h1 className="text-[24px] font-bold tracking-tight text-[#1d1d1f] md:text-[28px]">
            Din pipeline
          </h1>
          <p className="mt-0.5 text-[14px] text-[#86868b]">
            {metrics.totalCustomers} kunder · {formatCurrency(metrics.pipeline)} i pipeline
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd(true)}
          className="inline-flex items-center justify-center rounded-full bg-[#151414] px-5 py-2.5 text-[14px] font-semibold text-white shadow-sm transition-colors hover:bg-[#2B328C]"
        >
          + Ny kund
        </button>
      </header>

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {CRM_PHASES.map((phase) => {
          const count = customers.filter((c) => c.phase === phase.id).length;
          return (
            <span
              key={phase.id}
              className="flex shrink-0 items-center gap-1.5 rounded-full border border-black/[0.06] bg-white px-3 py-1 text-[12px] font-medium text-[#1d1d1f]"
            >
              <span className={`h-2 w-2 rounded-full ${phase.dot}`} />
              {phase.label}
              <span className="text-[#aeaeb2]">{count}</span>
            </span>
          );
        })}
      </div>

      {customers.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-2xl border border-dashed border-black/[0.1] bg-white/60 p-12 text-center">
          <p className="text-[19px] font-semibold text-[#1d1d1f]">Tom pipeline</p>
          <p className="mt-2 max-w-sm text-[15px] text-[#86868b]">
            Lägg till din första kund. Dra kort mellan kolumnerna när affären flyttar sig
            framåt.
          </p>
          <button
            type="button"
            onClick={() => setShowAdd(true)}
            className="mt-8 rounded-full bg-[#151414] px-8 py-3 text-[15px] font-semibold text-white transition-colors hover:bg-[#2B328C]"
          >
            Lägg till första kunden
          </button>
        </div>
      ) : (
        <CrmBoard
          customers={customers}
          draggingId={draggingId}
          onDragStart={setDraggingId}
          onDragEnd={() => setDraggingId(null)}
          onDrop={handleDrop}
        />
      )}

      <p className="mt-4 hidden text-center text-[12px] text-[#aeaeb2] md:block">
        Tips: Dra kort mellan kolumner för att uppdatera fas. Klicka på ett kort för detaljer.
      </p>

      <AddCustomerModal
        open={showAdd}
        onClose={() => setShowAdd(false)}
        onCreated={load}
      />
    </div>
  );
}
