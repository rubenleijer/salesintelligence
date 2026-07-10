"use client";

import { useState } from "react";
import { IconPlus } from "@/components/icons";
import { Badge, Card, SegmentedControl } from "@/components/ui";
import {
  CURRENT_SELLER_ID,
  getSeller,
  getSellerJournal,
  getTeamJournal,
} from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";

type Tab = "mine" | "team";

export default function JournalPage() {
  const [tab, setTab] = useState<Tab>("mine");
  const seller = getSeller(CURRENT_SELLER_ID)!;
  const myEntries = getSellerJournal(CURRENT_SELLER_ID);
  const teamEntries = getTeamJournal(seller.teamId);
  const entries = tab === "mine" ? myEntries : teamEntries;

  const typeLabel = {
    win: "Win",
    lesson: "Lärdom",
    goal: "Mål",
    call: "Samtal",
  };

  const typeVariant = {
    win: "success" as const,
    lesson: "warning" as const,
    goal: "info" as const,
    call: "default" as const,
  };

  const typeXp = {
    win: 30,
    lesson: 20,
    goal: 15,
    call: 25,
  };

  return (
    <div className="mx-auto max-w-lg px-5 pt-6">
      <h1 className="text-[28px] font-bold tracking-tight text-[#1d1d1f]">
        Dagbok
      </h1>
      <p className="mt-1 text-[15px] text-[#86868b]">
        Dokumentera wins och tjäna XP
      </p>

      <div className="mt-5">
        <SegmentedControl
          options={[
            { value: "mine" as Tab, label: "Mina" },
            { value: "team" as Tab, label: "Teamet" },
          ]}
          value={tab}
          onChange={setTab}
        />
      </div>

      <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#5856d6] to-[#7c3aed] py-3.5 text-[15px] font-bold text-white transition-transform active:scale-[0.98]">
        <IconPlus className="w-4 h-4" />
        Ny anteckning · +30 XP
      </button>

      <div className="mt-4 space-y-2">
        {entries.map((entry) => (
          <Card key={entry.id} className="!p-4">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant={typeVariant[entry.type]}>
                  {typeLabel[entry.type]}
                </Badge>
                <span className="text-[11px] text-[#aeaeb2]">{formatDate(entry.date)}</span>
                <span className="text-[11px] font-bold text-[#5856d6]">
                  +{typeXp[entry.type]} XP
                </span>
              </div>
              <div className="flex gap-2 text-[10px] font-semibold uppercase tracking-wider text-[#aeaeb2]">
                {entry.sharedWithTeam && <span>Team</span>}
                {entry.sharedWithCoach && <span>Coach</span>}
              </div>
            </div>
            <p className="text-[15px] font-bold text-[#1d1d1f]">{entry.title}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#86868b]">{entry.content}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
