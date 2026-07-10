import Link from "next/link";
import { redirect } from "next/navigation";
import { CompanyLogo } from "@/components/coach/CompanyHeader";
import { Card, SectionHeader, StatCard } from "@/components/ui";
import {
  buildTeamMetrics,
  initials,
  mapCompany,
  type DbCompany,
  type DbCustomer,
  type DbRoster,
  type DbTeam,
} from "@/lib/coach-data";
import { createClient } from "@/lib/supabase/server";
import { formatCurrency } from "@/lib/utils";

export default async function CoachDashboard() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("name")
    .eq("id", user.id)
    .single();

  const { data: teams } = await supabase
    .from("teams")
    .select("*, companies(*)")
    .eq("coach_id", user.id)
    .order("created_at", { ascending: false });

  if (!teams?.length) {
    return (
      <div className="mx-auto max-w-lg py-16 text-center">
        <h1 className="text-[32px] font-semibold tracking-tight text-[#1d1d1f]">
          Välkommen{profile?.name ? `, ${profile.name.split(" ")[0]}` : ""}
        </h1>
        <p className="mt-3 text-[17px] leading-relaxed text-[#86868b]">
          Du har inga kundföretag ännu. Starta med att ansluta ett företag och
          konfigurera team, mål och säljare.
        </p>
        <Link
          href="/coach/setup"
          className="mt-8 inline-flex rounded-full bg-[#0071e3] px-8 py-3 text-[15px] font-medium text-white hover:bg-[#0077ed]"
        >
          Kom igång med setup
        </Link>
      </div>
    );
  }

  const teamCards = await Promise.all(
    teams.map(async (team) => {
      const companyRow = (Array.isArray(team.companies) ? team.companies[0] : team.companies) as DbCompany;
      const company = mapCompany(companyRow);

      const { data: roster } = await supabase
        .from("team_roster")
        .select("id, name, email, profile_id")
        .eq("team_id", team.id);

      const sellerIds = (roster ?? [])
        .map((r: DbRoster) => r.profile_id)
        .filter(Boolean) as string[];

      let customers: DbCustomer[] = [];
      if (sellerIds.length) {
        const { data } = await supabase
          .from("customers")
          .select("id, seller_id, company_name, phase, status, value, next_meeting, closed_at")
          .in("seller_id", sellerIds);
        customers = data ?? [];
      }

      const metrics = buildTeamMetrics(
        company,
        team as DbTeam,
        roster?.length ?? companyRow.seller_count ?? 0,
        customers
      );

      return { team: team as DbTeam, company, roster: roster ?? [], metrics };
    })
  );

  const totalSellers = teamCards.reduce((a, t) => a + t.roster.length, 0);

  return (
    <div className="space-y-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-[32px] font-semibold tracking-tight text-[#1d1d1f]">
            Hej, {profile?.name?.split(" ")[0] ?? "coach"}
          </h1>
          <p className="mt-1 text-[15px] text-[#86868b]">
            {teamCards.length} kundföretag · {totalSellers} säljare
          </p>
        </div>
        <Link
          href="/coach/setup"
          className="inline-flex items-center justify-center rounded-full bg-[#0071e3] px-5 py-2.5 text-[13px] font-medium text-white hover:bg-[#0077ed]"
        >
          + Lägg till företag
        </Link>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Kundföretag" value={teamCards.length} />
        <StatCard label="Säljare totalt" value={totalSellers} />
        <StatCard
          label="Snitt avslut"
          value={`${Math.round(teamCards.reduce((a, t) => a + t.metrics.closeRate, 0) / teamCards.length)}%`}
        />
      </div>

      <div>
        <SectionHeader title="Dina kunder" />
        <div className="grid gap-3 md:grid-cols-2">
          {teamCards.map(({ team, company, roster, metrics }) => (
            <Link key={team.id} href={`/coach/teams/${team.id}`}>
              <Card hover>
                <div className="mb-4 flex items-start gap-4">
                  <CompanyLogo company={company} size="md" />
                  <div className="min-w-0 flex-1">
                    <h3 className="text-[17px] font-semibold text-[#1d1d1f]">{company.name}</h3>
                    <p className="text-[13px] text-[#86868b]">
                      {team.name} · {team.program}
                    </p>
                  </div>
                </div>

                <div className="mb-4 grid grid-cols-3 gap-3 text-center">
                  <div>
                    <p className="text-[17px] font-semibold text-[#1d1d1f]">
                      {formatCurrency(metrics.avgDealValue)}
                    </p>
                    <p className="text-[10px] font-medium text-[#aeaeb2]">Snitt affär</p>
                  </div>
                  <div>
                    <p className="text-[17px] font-semibold text-[#1d1d1f]">{metrics.closeRate}%</p>
                    <p className="text-[10px] font-medium text-[#aeaeb2]">Avslut</p>
                  </div>
                  <div>
                    <p className="text-[17px] font-semibold text-[#0071e3]">
                      {formatCurrency(metrics.projectedMonthlyRevenue)}
                    </p>
                    <p className="text-[10px] font-medium text-[#aeaeb2]">Prognos/mån</p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {roster.map((seller: DbRoster) => (
                    <span
                      key={seller.id}
                      className="rounded-full bg-black/[0.04] px-3 py-1 text-[12px] font-medium text-[#1d1d1f]"
                    >
                      {initials(seller.name)} {seller.name}
                    </span>
                  ))}
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
