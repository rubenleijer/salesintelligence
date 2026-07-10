import Link from "next/link";
import { notFound } from "next/navigation";
import { IconArrowLeft } from "@/components/icons";
import {
  Avatar,
  Badge,
  Card,
  ProgressBar,
  SectionHeader,
  StatCard,
} from "@/components/ui";
import {
  getSeller,
  getSellerCallInsights,
  getSellerJournal,
  getTeam,
} from "@/lib/mock-data";
import { formatDate, xpProgress } from "@/lib/utils";

export default async function SellerDetailPage({
  params,
}: {
  params: Promise<{ sellerId: string }>;
}) {
  const { sellerId } = await params;
  const seller = getSeller(sellerId);
  if (!seller) notFound();

  const team = getTeam(seller.teamId);
  const journal = getSellerJournal(sellerId);
  const callInsights = getSellerCallInsights(sellerId);

  const typeLabel: Record<string, string> = {
    win: "Win",
    lesson: "Lärdom",
    goal: "Mål",
    call: "Samtal",
  };

  return (
    <div className="space-y-10">
      <div>
        <Link
          href={`/coach/teams/${seller.teamId}`}
          className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0071e3] hover:text-[#0077ed]"
        >
          <IconArrowLeft className="w-3.5 h-3.5" />
          {team?.name}
        </Link>
        <div className="mt-4 flex items-center gap-5">
          <Avatar initials={seller.avatar} size="lg" />
          <div>
            <h1 className="text-[32px] font-semibold tracking-tight text-[#1d1d1f]">
              {seller.name}
            </h1>
            <p className="text-[15px] text-[#86868b]">
              Nivå {seller.level} · #{seller.rank} i teamet · {seller.streak} dagars streak
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Samtal/vecka" value={seller.callsThisWeek} />
        <StatCard label="Möten bokade" value={seller.meetingsBooked} />
        <StatCard label="Konvertering" value={`${seller.conversionRate}%`} />
        <StatCard label="Veckomål" value={`${seller.weeklyProgress}/${seller.weeklyGoal}`} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-[17px] font-semibold text-[#1d1d1f]">Progression</h2>
          <div className="mb-2 flex items-center justify-between text-[13px]">
            <span className="text-[#86868b]">
              {seller.xp} / {seller.xpToNextLevel} XP till nivå {seller.level + 1}
            </span>
            <span className="font-medium text-[#1d1d1f]">
              {xpProgress(seller.xp, seller.xpToNextLevel)}%
            </span>
          </div>
          <ProgressBar value={xpProgress(seller.xp, seller.xpToNextLevel)} />

          {seller.badges.length > 0 && (
            <div className="mt-6">
              <h3 className="mb-3 text-[13px] font-medium text-[#86868b]">Badges</h3>
              <div className="flex flex-wrap gap-2">
                {seller.badges.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-center gap-2.5 rounded-xl bg-black/[0.03] px-3.5 py-2.5"
                  >
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#1d1d1f] text-[10px] font-semibold text-white">
                      {badge.icon}
                    </span>
                    <div>
                      <p className="text-[13px] font-medium text-[#1d1d1f]">{badge.name}</p>
                      {badge.earnedAt && (
                        <p className="text-[11px] text-[#aeaeb2]">{formatDate(badge.earnedAt)}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>

        <div>
          <h2 className="mb-4 text-[17px] font-semibold text-[#1d1d1f]">AI-samtalsanalys</h2>
          {callInsights.length > 0 ? (
            <div className="space-y-3">
              {callInsights.map((call) => (
                <Card key={call.id}>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[13px] text-[#86868b]">{formatDate(call.date)}</span>
                    <Badge
                      variant={
                        call.score >= 75 ? "success" : call.score >= 60 ? "warning" : "danger"
                      }
                    >
                      {call.score}%
                    </Badge>
                  </div>
                  <p className="mb-4 text-[13px] leading-relaxed text-[#1d1d1f]">
                    {call.aiSummary}
                  </p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#34c759]">
                        Styrkor
                      </p>
                      <ul className="space-y-1">
                        {call.strengths.map((s) => (
                          <li key={s} className="text-[13px] text-[#86868b]">
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#ff9500]">
                        Förbättra
                      </p>
                      <ul className="space-y-1">
                        {call.improvements.map((s) => (
                          <li key={s} className="text-[13px] text-[#86868b]">
                            {s}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <p className="text-[13px] text-[#86868b]">
                Ingen samtalsanalys ännu. Koppla dialer för att aktivera AI-insikter.
              </p>
            </Card>
          )}
        </div>
      </div>

      <div>
        <SectionHeader title="Dagbok" />
        <div className="space-y-2">
          {journal.map((entry) => (
            <Card key={entry.id} className="!p-4">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge
                    variant={
                      entry.type === "win"
                        ? "success"
                        : entry.type === "lesson"
                          ? "warning"
                          : "info"
                    }
                  >
                    {typeLabel[entry.type]}
                  </Badge>
                  <span className="text-[13px] text-[#aeaeb2]">{formatDate(entry.date)}</span>
                </div>
                <div className="flex gap-2 text-[11px] text-[#aeaeb2]">
                  {entry.sharedWithTeam && <span>Team</span>}
                  {entry.sharedWithCoach && <span>Coach</span>}
                </div>
              </div>
              <p className="text-[15px] font-medium text-[#1d1d1f]">{entry.title}</p>
              <p className="mt-1 text-[13px] leading-relaxed text-[#86868b]">{entry.content}</p>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
