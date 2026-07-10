"use client";

import { useState } from "react";
import { CrmCard } from "@/components/seller/CrmCard";
import { CRM_PHASES, type SellerCustomer } from "@/lib/seller-crm";
import { formatCurrency } from "@/lib/utils";
import { cn } from "@/lib/utils";

type Props = {
  customers: SellerCustomer[];
  draggingId: string | null;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
  onDrop: (customerId: string, phase: number) => void;
};

export function CrmBoard({ customers, draggingId, onDragStart, onDragEnd, onDrop }: Props) {
  const [overPhase, setOverPhase] = useState<number | null>(null);

  return (
    <div className="flex gap-4 overflow-x-auto pb-4 md:pb-6">
      {CRM_PHASES.map((phase) => {
        const items = customers.filter((c) => c.phase === phase.id);
        const columnValue = items.reduce((a, c) => a + c.value, 0);
        const isOver = overPhase === phase.id;

        return (
          <div
            key={phase.id}
            className="flex w-[280px] shrink-0 flex-col md:w-[300px]"
            onDragOver={(e) => {
              e.preventDefault();
              e.dataTransfer.dropEffect = "move";
              setOverPhase(phase.id);
            }}
            onDragLeave={() => setOverPhase((p) => (p === phase.id ? null : p))}
            onDrop={(e) => {
              e.preventDefault();
              setOverPhase(null);
              const id = e.dataTransfer.getData("text/customer-id");
              if (id) onDrop(id, phase.id);
            }}
          >
            <div
              className={cn(
                "mb-3 flex items-center justify-between rounded-xl border px-3 py-2.5",
                phase.header
              )}
            >
              <div className="flex items-center gap-2">
                <span className={cn("h-2.5 w-2.5 rounded-full", phase.dot)} />
                <span className="text-[13px] font-semibold text-[#1d1d1f]">{phase.label}</span>
                <span className="rounded-full bg-white/80 px-1.5 py-0.5 text-[11px] font-medium text-[#86868b]">
                  {items.length}
                </span>
              </div>
              <span className="text-[11px] font-medium text-[#86868b]">
                {formatCurrency(columnValue)}
              </span>
            </div>

            <div
              className={cn(
                "flex min-h-[120px] flex-1 flex-col gap-2.5 rounded-xl border-2 border-dashed p-2 transition-colors",
                isOver ? "border-[#2B328C]/35 bg-[#2B328C]/[0.04]" : "border-transparent bg-black/[0.02]"
              )}
            >
              {items.map((customer) => (
                <div
                  key={customer.id}
                  className={cn(
                    draggingId === customer.id && "opacity-40"
                  )}
                >
                  <CrmCard
                    customer={customer}
                    onDragStart={onDragStart}
                    onDragEnd={onDragEnd}
                  />
                </div>
              ))}

              {!items.length && (
                <p className="px-2 py-6 text-center text-[12px] text-[#aeaeb2]">
                  Dra kunder hit
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
