import Link from "next/link";
import { CompanyLogo } from "@/components/coach/CompanyHeader";
import {
  Avatar,
  Badge,
  Card,
  ProgressBar,
  SectionHeader,
  StatCard,
} from "@/components/ui";
import {
  coach,
  getCompany,
  getTeamAiInsights,
  getTeamBusinessMetrics,
  getTeamSellers,
  teams,
} from "@/lib/mock-data";
import { formatCurrency, formatRelativeDate } from "@/lib/utils";

export default function CoachDashboard() {
  const allInsights = teams.flatMap((t) => getTeamAiInsights(t.id));
  const alerts = allInsights.filter((i) => i.type === "alert");

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-[32px] font-semibold tracking-tight text-[#1d1d1f]">
          Hej, {coach.name.split(" ")[0]}
        </h1>
        <p className="mt-1 text-[15px] text-[#86868b]">
          {teams.length} kundföretag ·{" "}
          {teams.reduce((a, t) => a + t.sellerIds.length, 0)} säljare under uppföljning
        </p>
      </div>

      {alerts.length > 0 && (
        <Card className="border-l-2 border-l-[#ff3b30]">
          <h2 className="mb-3 text-[15px] font-semibold text-[#1d1d1f]">
            Kräver uppmärksamhet
          </h2>
          <div className="space-y-3">
            {alerts.map((insight) => (
              <div key={insight.id} className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[15px] font-medium text-[#1d1d1f]">{insight.title}</p>
                  <p className="mt-0.5 text-[13px] text-[#86868b]">{insight.description}</p>
                </div>
                {insight.sellerId && (
                  <Link
                    href={`/coach/sellers/${insight.sellerId}`}
                    className="shrink-0 rounded-full bg-[#0071e3] px-4 py-1.5 text-[13px] font-medium text-white hover:bg-[#0077ed]"
                  >
                    Visa
                  </Link>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Kundföretag" value={teams.length} />
        <StatCard
          label="Snitt progress"
          value={`${Math.round(teams.reduce((a, t) => a + t.avgProgress, 0) / teams.length)}%`}
        />
        <StatCard label="AI-insikter" value={allInsights.length} sub="denna vecka" />
        <StatCard
          label="Längsta streak"
          value={`${Math.max(...teams.map((t) => t.activeStreak))} dagar`}
        />
      </div>

      <div>
        <SectionHeader title="Dina kunder" />
        <div className="grid gap-3 md:grid-cols-2">
          {teams.map((team) => {
            const company = getCompany(team.companyId)!;
            const teamSellers = getTeamSellers(team.id);
            const metrics = getTeamBusinessMetrics(team.id)!;
            const atRisk = teamSellers.filter((s) => s.streak < 5).length;

            return (
              <Link key={team.id} href={`/coach/teams/${team.id}`}>
                <Card hover>
                  <div className="mb-4 flex items-start gap-4">
                    <CompanyLogo company={company} size="md" />
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[17px] font-semibold text-[#1d1d1f]">
                        {company.name}
                      </h3>
                      <p className="text-[13px] text-[#86868b]">
                        {team.name} · {company.contactName}
                      </p>
                    </div>
                    <Badge variant={atRisk > 0 ? "warning" : "success"}>
                      {teamSellers.length} säljare
                    </Badge>
                  </div>

                  <div className="mb-3 grid grid-cols-3 gap-3 text-center">
                    <div>
                      <p className="text-[17px] font-semibold text-[#1d1d1f]">
                        {formatCurrency(metrics.avgDealValue)}
                      </p>
                      <p className="text-[10px] font-medium text-[#aeaeb2]">Snitt affär</p>
                    </div>
                    <div>
                      <p className="text-[17px] font-semibold text-[#1d1d1f]">
                        {metrics.closeRate}%
                      </p>
                      <p className="text-[10px] font-medium text-[#aeaeb2]">Avslut</p>
                    </div>
                    <div>
                      <p className="text-[17px] font-semibold text-[#0071e3]">
                        {formatCurrency(metrics.projectedMonthlyRevenue)}
                      </p>
                      <p className="text-[10px] font-medium text-[#aeaeb2]">Prognos/mån</p>
                    </div>
                  </div>

                  <div className="mb-2 flex items-center justify-between text-[13px]">
                    <span className="text-[#86868b]">Utbildningsprogress</span>
                    <span className="font-medium text-[#1d1d1f]">{team.avgProgress}%</span>
                  </div>
                  <ProgressBar value={team.avgProgress} />

                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex -space-x-2">
                      {teamSellers.slice(0, 4).map((s) => (
                        <Avatar key={s.id} initials={s.avatar} size="sm" />
                      ))}
                    </div>
                    <span className="text-[11px] text-[#aeaeb2]">
                      {formatRelativeDate(team.startDate)}
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
