export type SellerCustomer = {
  id: string;
  company_name: string;
  contact_name: string | null;
  contact_email: string | null;
  phase: number;
  status: string;
  value: number;
  next_meeting: string | null;
  updated_at?: string;
};

export type SellerMetrics = {
  pipeline: number;
  active: number;
  closed: number;
  closeRate: number;
  avgDeal: number;
  totalCustomers: number;
  upcomingMeetings: number;
  wonValue: number;
};

export const CRM_PHASES = [
  {
    id: 0,
    label: "Lead",
    dot: "bg-[#a8a6a5]",
    header: "bg-[#f1f0ef] border-[#e0dfdf]",
    accent: "#767574",
    statuses: ["Ny lead", "Kontaktad", "Ej svar", "Återkoppla"],
  },
  {
    id: 1,
    label: "Kvalificerad",
    dot: "bg-[#2B328C]",
    header: "bg-[#eef0f8] border-[#d5d9ef]",
    accent: "#2B328C",
    statuses: ["Kvalificerad", "Behov kartlagt", "Beslutsfattare identifierad"],
  },
  {
    id: 2,
    label: "Demo",
    dot: "bg-[#5c6b8a]",
    header: "bg-[#f0f2f6] border-[#dce1ea]",
    accent: "#5c6b8a",
    statuses: ["Demo bokad", "Demo genomförd", "Uppföljning"],
  },
  {
    id: 3,
    label: "Förhandling",
    dot: "bg-amber-500",
    header: "bg-amber-50 border-amber-200",
    accent: "#ff9500",
    statuses: ["Offert skickad", "Förhandling", "Väntar på signatur"],
  },
  {
    id: 4,
    label: "Stängd",
    dot: "bg-emerald-500",
    header: "bg-emerald-50 border-emerald-200",
    accent: "#34c759",
    statuses: ["Vunnen", "Förlorad", "Pausad"],
  },
] as const;

export function getPhase(id: number) {
  return CRM_PHASES.find((p) => p.id === id) ?? CRM_PHASES[0];
}

export function defaultStatusForPhase(phaseId: number, currentStatus?: string) {
  const phase = getPhase(phaseId);
  const statuses = phase.statuses as readonly string[];
  if (currentStatus && statuses.includes(currentStatus)) return currentStatus;
  return statuses[0];
}

export function phaseHasStatus(phaseId: number, status: string) {
  const phase = getPhase(phaseId);
  return (phase.statuses as readonly string[]).includes(status);
}

export function computeSellerMetrics(customers: SellerCustomer[]): SellerMetrics {
  const closed = customers.filter((c) => c.phase === 4);
  const active = customers.filter((c) => c.phase > 0 && c.phase < 4);
  const meetings = customers.filter((c) => c.phase >= 2).length;
  const closeRate = meetings > 0 ? Math.round((closed.length / meetings) * 100) : 0;
  const avgDeal =
    closed.length > 0
      ? Math.round(closed.reduce((a, c) => a + c.value, 0) / closed.length)
      : 0;
  const pipeline = customers.filter((c) => c.phase < 4).reduce((a, c) => a + c.value, 0);
  const wonValue = closed.reduce((a, c) => a + c.value, 0);
  const now = Date.now();
  const upcomingMeetings = customers.filter(
    (c) => c.next_meeting && new Date(c.next_meeting).getTime() >= now
  ).length;

  return {
    pipeline,
    active: active.length,
    closed: closed.length,
    closeRate,
    avgDeal,
    totalCustomers: customers.length,
    upcomingMeetings,
    wonValue,
  };
}

export function formatMeeting(date: string | null) {
  if (!date) return null;
  const d = new Date(date);
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const time = d.toLocaleTimeString("sv-SE", { hour: "2-digit", minute: "2-digit" });
  if (d.toDateString() === today.toDateString()) return `Idag ${time}`;
  if (d.toDateString() === tomorrow.toDateString()) return `Imorgon ${time}`;
  return d.toLocaleDateString("sv-SE", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function isMeetingSoon(date: string | null) {
  if (!date) return false;
  const diff = new Date(date).getTime() - Date.now();
  return diff >= 0 && diff < 48 * 60 * 60 * 1000;
}
