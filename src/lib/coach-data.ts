import type { Company, TeamBusinessMetrics } from "@/lib/types";
import { calcProjectedRevenue } from "@/lib/utils";

export type DbCompany = {
  id: string;
  org_number: string;
  name: string;
  logo: string | null;
  brand_color: string | null;
  industry: string | null;
  avg_deal_value: number | null;
  close_rate: number | null;
  sales_cycle_days: number | null;
  contact_name: string | null;
  contact_role: string | null;
  employees: number | null;
  seller_count: number | null;
  created_at: string;
};

export type DbTeam = {
  id: string;
  name: string;
  company_id: string;
  coach_id: string;
  program: string | null;
  pipeline_value: number | null;
  active_deals: number | null;
  target_meetings_weekly: number | null;
  revenue_goal: number | null;
  coach_notes: string | null;
  created_at: string;
  companies: DbCompany | DbCompany[] | null;
};

export type DbRoster = {
  id: string;
  name: string;
  email: string | null;
  profile_id: string | null;
};

export type DbCustomer = {
  id: string;
  seller_id: string;
  company_name: string;
  phase: number;
  status: string;
  value: number;
  next_meeting: string | null;
  closed_at: string | null;
};

export function mapCompany(row: DbCompany): Company {
  return {
    id: row.id,
    name: row.name,
    logo: row.logo ?? row.name.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
    brandColor: row.brand_color ?? "#5856d6",
    industry: row.industry ?? "—",
    avgDealValue: row.avg_deal_value ?? 0,
    closeRate: row.close_rate ?? 0,
    salesCycleDays: row.sales_cycle_days ?? 45,
    contactName: row.contact_name ?? "—",
    contactRole: row.contact_role ?? "VD",
    employees: row.employees ?? 0,
    annualRevenue: 0,
  };
}

export function buildTeamMetrics(
  company: Company,
  team: DbTeam,
  sellerCount: number,
  customers: DbCustomer[]
): TeamBusinessMetrics {
  const activeDeals = customers.filter((c) => c.phase > 0 && c.phase < 4).length;
  const pipelineValue = customers.filter((c) => c.phase < 4).reduce((a, c) => a + c.value, 0);
  const meetingsThisWeek = team.target_meetings_weekly ?? customers.filter((c) => c.phase >= 2).length;
  const closeRate = company.closeRate;
  const avgDealValue = company.avgDealValue;
  const weeklyMeetings = meetingsThisWeek;
  const projectedMonthlyRevenue = calcProjectedRevenue(weeklyMeetings * 4, closeRate, avgDealValue);
  const sellers = Math.max(sellerCount, 1);

  return {
    avgDealValue,
    closeRate,
    meetingsThisWeek: weeklyMeetings,
    projectedMonthlyRevenue,
    projectedQuarterlyRevenue: projectedMonthlyRevenue * 3,
    pipelineValue,
    activeDeals,
    revenuePerSeller: Math.round(projectedMonthlyRevenue / sellers),
    trainingROI: Math.round(180 + closeRate * 2),
  };
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
