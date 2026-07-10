import Link from "next/link";
import { notFound } from "next/navigation";
import { BusinessMetrics } from "@/components/coach/BusinessMetrics";
import { CompanyHeader } from "@/components/coach/CompanyHeader";
import { IconArrowLeft } from "@/components/icons";
import { Avatar, Card, SectionHeader } from "@/components/ui";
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

export default async function TeamPage({
  params,
}: {
  params: Promise<{ teamId: string }>;
}) {
  const { teamId } = await params;
  const supabase = await createClient();

  const { data: team } = await supabase
    .from("teams")
    .select("*, companies(*)")
    .eq("id", teamId)
    .single();

  if (!team) notFound();

  const companyRow = (Array.isArray(team.companies) ? team.companies[0] : team.companies) as DbCompany;
  const company = mapCompany(companyRow);

  const { data: roster } = await supabase
    .from("team_roster")
    .select("id, name, email, profile_id")
    .eq("team_id", teamId);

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
    roster?.length ?? 0,
    customers
  );

  const customersBySeller = (roster ?? []).map((seller: DbRoster) => {
    const sellerCustomers = seller.profile_id
      ? customers.filter((c) => c.seller_id === seller.profile_id)
      : [];
    const closed = sellerCustomers.filter((c) => c.phase === 4);
    const pipeline = sellerCustomers.filter((c) => c.phase < 4).reduce((a, c) => a + c.value, 0);
    return { seller, sellerCustomers, closed: closed.length, pipeline };
  });

  return (
    <div className="space-y-10">
      <Link
        href="/coach"
        className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#0071e3] hover:text-[#0077ed]"
      >
        <IconArrowLeft className="h-3.5 w-3.5" />
        Tillbaka
      </Link>

      <CompanyHeader
        company={company}
        teamName={team.name}
        program={team.program ?? "—"}
      />

      <div>
        <SectionHeader title="Affärsdata" />
        <BusinessMetrics metrics={metrics} />
      </div>

      {(team as DbTeam).coach_notes && (
        <Card>
          <h2 className="text-[15px] font-semibold text-[#1d1d1f]">Coach-anteckningar</h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[#86868b]">
            {(team as DbTeam).coach_notes}
          </p>
        </Card>
      )}

      <div>
        <SectionHeader title="Säljare" />
        <div className="grid gap-3 md:grid-cols-2">
          {customersBySeller.map(({ seller, sellerCustomers, closed, pipeline }) => (
            <Card key={seller.id}>
              <div className="flex items-center gap-3">
                <Avatar initials={initials(seller.name)} />
                <div>
                  <p className="text-[15px] font-semibold text-[#1d1d1f]">{seller.name}</p>
                  <p className="text-[13px] text-[#86868b]">{seller.email || "Ej kopplad"}</p>
                </div>
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                <div>
                  <p className="text-[17px] font-semibold">{sellerCustomers.length}</p>
                  <p className="text-[10px] text-[#aeaeb2]">Kunder</p>
                </div>
                <div>
                  <p className="text-[17px] font-semibold">{closed}</p>
                  <p className="text-[10px] text-[#aeaeb2]">Stängda</p>
                </div>
                <div>
                  <p className="text-[17px] font-semibold text-[#0071e3]">
                    {formatCurrency(pipeline)}
                  </p>
                  <p className="text-[10px] text-[#aeaeb2]">Pipeline</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      <div>
        <SectionHeader title="Team-mål" />
        <div className="grid gap-3 sm:grid-cols-3">
          <Card>
            <p className="text-[13px] text-[#86868b]">Möten per vecka</p>
            <p className="mt-1 text-[24px] font-semibold">{(team as DbTeam).target_meetings_weekly ?? "—"}</p>
          </Card>
          <Card>
            <p className="text-[13px] text-[#86868b]">Omsättningsmål</p>
            <p className="mt-1 text-[24px] font-semibold">
              {(team as DbTeam).revenue_goal
                ? formatCurrency((team as DbTeam).revenue_goal!)
                : "—"}
            </p>
          </Card>
          <Card>
            <p className="text-[13px] text-[#86868b]">Säljare i team</p>
            <p className="mt-1 text-[24px] font-semibold">{roster?.length ?? 0}</p>
          </Card>
        </div>
      </div>
    </div>
  );
}
