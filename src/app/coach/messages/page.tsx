"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function CoachMessagesPage() {
  const [tab, setTab] = useState<"message" | "challenge" | "report">("message");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [teamId, setTeamId] = useState("");
  const [teams, setTeams] = useState<{ id: string; name: string }[]>([]);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (!user) return;
      supabase.from("teams").select("id, name").eq("coach_id", user.id).then(({ data }) => {
        if (data) {
          setTeams(data);
          if (data[0]) setTeamId(data[0].id);
        }
      });
    });
  }, []);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();

    if (tab === "challenge") {
      await supabase.from("challenges").insert({ team_id: teamId, title, description: content });
    } else if (tab === "report") {
      await supabase.from("reports").insert({ team_id: teamId, title, content, sent_to_manager: true });
    } else {
      await supabase.from("messages").insert({ team_id: teamId, title, content });
    }
    setSent(true);
    setTitle("");
    setContent("");
    setTimeout(() => setSent(false), 3000);
  }

  return (
    <div className="mx-auto max-w-lg space-y-6">
      <h1 className="text-[28px] font-semibold text-[#1d1d1f]">Kommunikation</h1>
      <p className="text-[15px] text-[#86868b]">
        Skicka meddelanden, pusha utmaningar eller generera rapporter till VD
      </p>

      <div className="flex gap-1 rounded-[10px] bg-black/[0.04] p-0.5">
        {(["message", "challenge", "report"] as const).map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`flex-1 rounded-[8px] py-2 text-[13px] font-medium ${
              tab === t ? "bg-white shadow-sm text-[#1d1d1f]" : "text-[#86868b]"
            }`}
          >
            {t === "message" ? "Meddelande" : t === "challenge" ? "Utmaning" : "Rapport"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSend} className="space-y-4">
        {teams.length > 0 && (
          <select value={teamId} onChange={(e) => setTeamId(e.target.value)}
            className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]">
            {teams.map((t) => (
              <option key={t.id} value={t.id}>{t.name}</option>
            ))}
          </select>
        )}
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Titel" required
          className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]" />
        <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Innehåll" rows={5} required
          className="w-full rounded-xl border border-black/[0.08] px-4 py-3 text-[15px]" />
        <button type="submit" className="w-full rounded-xl bg-[#0071e3] py-3 text-[15px] font-medium text-white">
          {tab === "report" ? "Skicka rapport till VD" : tab === "challenge" ? "Publicera utmaning" : "Skicka meddelande"}
        </button>
        {sent && <p className="text-center text-[13px] text-[#34c759]">Skickat till molnet</p>}
      </form>
    </div>
  );
}
