import { CompanyLogo } from "@/components/coach/CompanyHeader";
import {
  Avatar,
  Badge,
  Card,
  ProgressBar,
  RankBadge,
  SectionHeader,
} from "@/components/ui";
import {
  CURRENT_MANAGER_ID,
  getCompany,
  getCompanySellers,
  getCompanyTeams,
  getLeaderboard,
  getManager,
  getTeamBusinessMetrics,
} from "@/lib/mock-data";
import { formatCurrency, levelTitle } from "@/lib/utils";

export default function AdminTeamPage() {
  const manager = getManager(CURRENT_MANAGER_ID)!;
  const company = getCompany(manager.companyId)!;
  const companyTeams = getCompanyTeams(manager.companyId);
  const team = companyTeams[0];
  const sellers = getCompanySellers(manager.companyId);
  const leaderboard = team ? getLeaderboard(team.id) : [];
  const metrics = team ? getTeamBusinessMetrics(team.id) : null;

  return (
    <div className="space-y-10">
      <div className="flex items-center gap-4">
        <CompanyLogo company={company} size="md" />
        <div>
          <h1 className="text-[32px] font-semibold tracking-tight text-[#1d1d1f]">
            {team?.name ?? "Mitt team"}
          </h1>
          <p className="text-[15px] text-[#86868b]">
            {sellers.length} säljare · {team?.program}
          </p>
        </div>
      </div>

      {metrics && (
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            { label: "Snitt affär", value: formatCurrency(metrics.avgDealValue) },
            { label: "Avslutsfrekvens", value: `${metrics.closeRate}%` },
            { label: "Prognos/mån", value: formatCurrency(metrics.projectedMonthlyRevenue) },
            { label: "Pipeline", value: formatCurrency(metrics.pipelineValue) },
          ].map((item) => (
            <Card key={item.label}>
              <span className="text-[13px] font-medium text-[#86868b]">{item.label}</span>
              <span className="mt-1 block text-[24px] font-semibold tracking-tight text-[#1d1d1f]">
                {item.value}
              </span>
            </Card>
          ))}
        </div>
      )}

      <div>
        <SectionHeader title="Individuell prestation" />
        <div className="space-y-2">
          {sellers
            .sort((a, b) => a.rank - b.rank)
            .map((seller) => (
              <Card key={seller.id} className="!p-4">
                <div className="flex items-center gap-4">
                  <RankBadge rank={seller.rank} />
                  <Avatar initials={seller.avatar} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <p className="text-[15px] font-medium text-[#1d1d1f]">{seller.name}</p>
                      <span className="text-[11px] text-[#86868b]">
                        Lv.{seller.level} {levelTitle(seller.level)}
                      </span>
                      {seller.bonusEligible && <Badge variant="success">Bonus</Badge>}
                    </div>
                    <div className="mt-2 grid grid-cols-4 gap-2 text-center">
                      {[
                        { l: "Samtal", v: seller.callsThisWeek },
                        { l: "Möten", v: seller.meetingsBooked },
                        { l: "Avslut", v: seller.dealsClosed },
                        { l: "Streak", v: `${seller.streak}d` },
                      ].map((s) => (
                        <div key={s.l}>
                          <p className="text-[15px] font-semibold text-[#1d1d1f]">{s.v}</p>
                          <p className="text-[10px] text-[#aeaeb2]">{s.l}</p>
                        </div>
                      ))}
                    </div>
                    <ProgressBar
                      value={(seller.weeklyProgress / seller.weeklyGoal) * 100}
                      className="mt-3"
                    />
                  </div>
                </div>
              </Card>
            ))}
        </div>
      </div>

      {leaderboard.length > 0 && (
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
                  <p className="text-[11px] text-[#86868b]">{entry.xp} XP · {entry.streak}d streak</p>
                </div>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
}
