import Link from "next/link";
import { notFound } from "next/navigation";
import { BusinessMetrics } from "@/components/coach/BusinessMetrics";
import { CompanyHeader } from "@/components/coach/CompanyHeader";
import { IconArrowLeft } from "@/components/icons";
import {
  Avatar,
  Badge,
  Card,
  ProgressBar,
  RankBadge,
  SectionHeader,
} from "@/components/ui";
import {
  getCompany,
  getLeaderboard,
  getTeam,
  getTeamAiInsights,
  getTeamBusinessMetrics,
  getTeamJournal,
  getTeamSellers,
} from "@/lib/mock-data";
import { formatDate, formatCurrency, xpProgress } from "@/lib/utils";

export default async function TeamPage({
  params,
}: {
  params: Promise<{ teamId: string }>;
}) {
  const { teamId } = await params;
  const team = getTeam(teamId);
  if (!team) notFound();

  const company = getCompany(team.companyId)!;
  const teamSellers = getTeamSellers(teamId);
  const leaderboard = getLeaderboard(teamId);
  const insights = getTeamAiInsights(teamId);
  const journal = getTeamJournal(teamId);
  const metrics = getTeamBusinessMetrics(teamId)!;

  const insightBorder = {
    alert: "border-l-[#ff3b30]",
    success: "border-l-[#34c759]",
    opportunity: "border-l-[#0071e3]",
  };

  return (
    <div className="space-y-10">
      <Link
        href="/coach"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0071e3] hover:text-[#0077ed]"
      >
        <IconArrowLeft className="w-3.5 h-3.5" />
        Tillbaka
      </Link>

      <CompanyHeader company={company} teamName={team.name} program={team.program} />

      <div>
        <SectionHeader title="Affärsdata" />
        <BusinessMetrics metrics={metrics} />
      </div>

      {insights.length > 0 && (
        <div>
          <SectionHeader title="AI-rekommendationer" />
          <div className="grid gap-3 md:grid-cols-2">
            {insights.map((insight) => (
              <Card key={insight.id} className={`border-l-2 ${insightBorder[insight.type]}`}>
                <p className="text-[15px] font-medium text-[#1d1d1f]">{insight.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-[#86868b]">
                  {insight.description}
                </p>
                {insight.action && (
                  <p className="mt-3 text-[13px] font-medium text-[#0071e3]">
                    {insight.action}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <SectionHeader title="Säljare" />
          <div className="space-y-2">
            {teamSellers
              .sort((a, b) => a.rank - b.rank)
              .map((seller) => {
                const sellerRevenue = Math.round(
                  seller.meetingsBooked * 4 * (company.closeRate / 100) * company.avgDealValue
                );
                return (
                  <Link key={seller.id} href={`/coach/sellers/${seller.id}`}>
                    <Card hover className="flex items-center gap-4 !p-4">
                      <RankBadge rank={seller.rank} />
                      <Avatar initials={seller.avatar} />
                      <div className="min-w-0 flex-1">
                        <p className="text-[15px] font-medium text-[#1d1d1f]">{seller.name}</p>
                        <p className="mt-0.5 text-[13px] text-[#86868b]">
                          {seller.meetingsBooked} möten · {seller.dealsClosed} avslut ·{" "}
                          {formatCurrency(sellerRevenue)}/mån
                        </p>
                        <ProgressBar
                          value={xpProgress(seller.xp, seller.xpToNextLevel)}
                          className="mt-2"
                        />
                      </div>
                      <Badge
                        variant={
                          seller.weeklyProgress >= seller.weeklyGoal ? "success" : "warning"
                        }
                      >
                        {seller.weeklyProgress}/{seller.weeklyGoal}
                      </Badge>
                    </Card>
                  </Link>
                );
              })}
          </div>
        </div>

        <div>
          <SectionHeader title="Leaderboard" />
          <Card className="!p-0 overflow-hidden">
            {leaderboard.map((entry, i) => (
              <div
                key={entry.sellerId}
                className={`flex items-center gap-3 px-5 py-3.5 ${
                  i > 0 ? "border-t border-black/[0.04]" : ""
                }`}
              >
                <RankBadge rank={entry.rank} />
                <Avatar initials={entry.avatar} size="sm" />
                <div className="flex-1">
                  <p className="text-[15px] font-medium text-[#1d1d1f]">{entry.name}</p>
                  <p className="text-[11px] text-[#86868b]">{entry.xp} XP</p>
                </div>
                <span className="text-[13px] tabular-nums text-[#86868b]">
                  {entry.streak}d
                </span>
              </div>
            ))}
          </Card>

          <SectionHeader title="Teamets dagbok" />
          <div className="space-y-2">
            {journal.slice(0, 3).map((entry) => {
              const seller = teamSellers.find((s) => s.id === entry.sellerId);
              return (
                <Card key={entry.id} className="!p-4">
                  <div className="mb-2 flex items-center gap-2">
                    {seller && <Avatar initials={seller.avatar} size="sm" />}
                    <div>
                      <p className="text-[15px] font-medium text-[#1d1d1f]">{entry.title}</p>
                      <p className="text-[11px] text-[#aeaeb2]">
                        {seller?.name} · {formatDate(entry.date)}
                      </p>
                    </div>
                  </div>
                  <p className="text-[13px] leading-relaxed text-[#86868b]">{entry.content}</p>
                </Card>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
