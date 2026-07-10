import Link from "next/link";
import { CompanyHeader, CompanyLogo } from "@/components/coach/CompanyHeader";
import { BusinessMetrics } from "@/components/coach/BusinessMetrics";
import {
  Avatar,
  Badge,
  Card,
  ProgressBar,
  SectionHeader,
  StatCard,
} from "@/components/ui";
import {
  CURRENT_MANAGER_ID,
  getCompany,
  getCompanySellers,
  getCompanyTeams,
  getManager,
  getTeamBusinessMetrics,
} from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";

export default function AdminDashboard() {
  const manager = getManager(CURRENT_MANAGER_ID)!;
  const company = getCompany(manager.companyId)!;
  const companyTeams = getCompanyTeams(manager.companyId);
  const companySellers = getCompanySellers(manager.companyId);
  const team = companyTeams[0];
  const metrics = team ? getTeamBusinessMetrics(team.id)! : null;

  const bonusEligible = companySellers.filter((s) => s.bonusEligible);
  const atRisk = companySellers.filter((s) => s.streak < 5 || s.weeklyProgress < s.weeklyGoal / 2);
  const totalDeals = companySellers.reduce((a, s) => a + s.dealsClosed, 0);
  const avgTrainingProgress = Math.round(
    companySellers.reduce((a, s) => a + (s.weeklyProgress / s.weeklyGoal) * 100, 0) /
      companySellers.length
  );

  return (
    <div className="space-y-10">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[13px] font-medium text-[#86868b]">{manager.role}</p>
          <h1 className="text-[32px] font-semibold tracking-tight text-[#1d1d1f]">
            Hej, {manager.name.split(" ")[0]}
          </h1>
        </div>
        <CompanyLogo company={company} size="md" />
      </div>

      {team && (
        <CompanyHeader
          company={company}
          teamName={team.name}
          program={team.program}
        />
      )}

      {metrics && (
        <div>
          <SectionHeader title="Affärsöversikt" />
          <BusinessMetrics metrics={metrics} />
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Säljare" value={companySellers.length} />
        <StatCard label="Avslut denna månad" value={totalDeals} />
        <StatCard label="Bonusberättigade" value={bonusEligible.length} sub="denna vecka" />
        <StatCard label="Träningsgrad" value={`${avgTrainingProgress}%`} sub="snitt" />
      </div>

      {atRisk.length > 0 && (
        <Card className="border-l-2 border-l-[#ff9500]">
          <h2 className="mb-3 text-[15px] font-semibold text-[#1d1d1f]">
            Säljare som behöver stöd
          </h2>
          <div className="space-y-2">
            {atRisk.map((seller) => (
              <div key={seller.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Avatar initials={seller.avatar} size="sm" />
                  <div>
                    <p className="text-[15px] font-medium text-[#1d1d1f]">{seller.name}</p>
                    <p className="text-[13px] text-[#86868b]">
                      {seller.streak}d streak · {seller.weeklyProgress}/{seller.weeklyGoal} mål
                    </p>
                  </div>
                </div>
                <Badge variant="warning">Under mål</Badge>
              </div>
            ))}
          </div>
        </Card>
      )}

      <div>
        <SectionHeader
          title="Säljare & bonusstatus"
          action={
            <Link href="/admin/team" className="text-[13px] font-medium text-[#0071e3]">
              Visa alla
            </Link>
          }
        />
        <Card className="!p-0 overflow-hidden">
          {companySellers
            .sort((a, b) => a.rank - b.rank)
            .map((seller, i) => (
              <div
                key={seller.id}
                className={`flex items-center gap-4 px-5 py-4 ${
                  i > 0 ? "border-t border-black/[0.04]" : ""
                }`}
              >
                <Avatar initials={seller.avatar} />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-[15px] font-medium text-[#1d1d1f]">{seller.name}</p>
                    {seller.bonusEligible && (
                      <Badge variant="success">Bonus</Badge>
                    )}
                  </div>
                  <p className="mt-0.5 text-[13px] text-[#86868b]">
                    {seller.dealsClosed} avslut · {seller.meetingsBooked} möten · Nivå{" "}
                    {seller.level}
                  </p>
                  <ProgressBar
                    value={(seller.weeklyProgress / seller.weeklyGoal) * 100}
                    className="mt-2"
                  />
                </div>
                <div className="text-right">
                  <p className="text-[15px] font-semibold text-[#1d1d1f]">
                    {formatCurrency(
                      Math.round(
                        seller.meetingsBooked *
                          4 *
                          (company.closeRate / 100) *
                          company.avgDealValue
                      )
                    )}
                  </p>
                  <p className="text-[11px] text-[#aeaeb2]">prognos/mån</p>
                </div>
              </div>
            ))}
        </Card>
      </div>

      <Card className="!bg-[#f5f5f7]">
        <h3 className="text-[17px] font-semibold text-[#1d1d1f]">Utbildnings-ROI</h3>
        <p className="mt-2 text-[15px] leading-relaxed text-[#86868b]">
          Baserat på ökad aktivitet och avslutsfrekvens sedan utbildningsstart beräknas
          utbildningen generera{" "}
          <span className="font-semibold text-[#34c759]">
            {metrics ? `${metrics.trainingROI}% ROI` : "—"}
          </span>{" "}
          jämfört med investerad coachkostnad.
        </p>
        {metrics && (
          <p className="mt-3 text-[13px] text-[#86868b]">
            Beräknad ökad omsättning: {formatCurrency(metrics.projectedQuarterlyRevenue)} per
            kvartal vid nuvarande takt.
          </p>
        )}
      </Card>
    </div>
  );
}
