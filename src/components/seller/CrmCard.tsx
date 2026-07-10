"use client";

import Link from "next/link";
import { IconCalendar } from "@/components/icons";
import {
  formatMeeting,
  getPhase,
  isMeetingSoon,
  type SellerCustomer,
} from "@/lib/seller-crm";
import { formatCurrency } from "@/lib/utils";

type Props = {
  customer: SellerCustomer;
  onDragStart: (id: string) => void;
  onDragEnd: () => void;
};

export function CrmCard({ customer, onDragStart, onDragEnd }: Props) {
  const phase = getPhase(customer.phase);
  const meeting = formatMeeting(customer.next_meeting);
  const soon = isMeetingSoon(customer.next_meeting);

  return (
    <div
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/customer-id", customer.id);
        e.dataTransfer.effectAllowed = "move";
        onDragStart(customer.id);
      }}
      onDragEnd={onDragEnd}
      className="group cursor-grab rounded-xl border border-black/[0.06] bg-white p-3.5 shadow-sm transition-all active:cursor-grabbing hover:border-black/[0.1] hover:shadow-md"
    >
      <Link href={`/seller/crm/${customer.id}`} className="block" draggable={false}>
        <div className="flex items-start justify-between gap-2">
          <p className="text-[14px] font-semibold leading-snug text-[#1d1d1f]">
            {customer.company_name}
          </p>
          <span
            className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold text-white"
            style={{ backgroundColor: phase.accent }}
          >
            {formatCurrency(customer.value)}
          </span>
        </div>

        {customer.contact_name && (
          <p className="mt-1.5 text-[12px] text-[#86868b]">{customer.contact_name}</p>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-medium"
            style={{
              backgroundColor: `${phase.accent}18`,
              color: phase.accent,
            }}
          >
            {customer.status}
          </span>
        </div>

        {meeting && (
          <div
            className={`mt-2.5 flex items-center gap-1.5 text-[11px] ${
              soon ? "font-medium text-[#ff9500]" : "text-[#86868b]"
            }`}
          >
            <IconCalendar className="h-3.5 w-3.5 shrink-0" />
            {meeting}
          </div>
        )}
      </Link>
    </div>
  );
}
