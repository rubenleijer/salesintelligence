export function cn(...classes: (string | boolean | undefined | null)[]) {
  return classes.filter(Boolean).join(" ");
}

export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString("sv-SE", {
    day: "numeric",
    month: "short",
  });
}

export function formatRelativeDate(date: string): string {
  const diff = Date.now() - new Date(date).getTime();
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return "Idag";
  if (days === 1) return "Igår";
  if (days < 7) return `${days} dagar sedan`;
  return formatDate(date);
}

export function xpProgress(xp: number, xpToNextLevel: number): number {
  return Math.min(100, Math.round((xp / xpToNextLevel) * 100));
}

export function formatCurrency(amount: number): string {
  if (amount >= 1_000_000) {
    return `${(amount / 1_000_000).toFixed(1)} Mkr`;
  }
  if (amount >= 1_000) {
    return `${Math.round(amount / 1_000)} tkr`;
  }
  return `${amount} kr`;
}

export function formatCurrencyFull(amount: number): string {
  return new Intl.NumberFormat("sv-SE", {
    style: "currency",
    currency: "SEK",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function levelTitle(level: number): string {
  if (level >= 10) return "Legend";
  if (level >= 8) return "Ace";
  if (level >= 6) return "Striker";
  if (level >= 4) return "Hunter";
  if (level >= 2) return "Prospect";
  return "Rookie";
}

export function calcProjectedRevenue(
  meetings: number,
  closeRate: number,
  avgDealValue: number
): number {
  return Math.round(meetings * (closeRate / 100) * avgDealValue);
}

export function categoryLabel(category: string): string {
  const labels: Record<string, string> = {
    discovery: "Behovsanalys",
    objection: "Invändningar",
    closing: "Avslut",
    pipeline: "Pipeline",
    mindset: "Mindset",
  };
  return labels[category] ?? category;
}

export function categoryColor(category: string): string {
  const colors: Record<string, string> = {
    discovery: "bg-[#0071e3]/8 text-[#0071e3]",
    objection: "bg-[#ff9500]/8 text-[#c93400]",
    closing: "bg-[#34c759]/8 text-[#248a3d]",
    pipeline: "bg-[#5856d6]/8 text-[#5856d6]",
    mindset: "bg-[#af52de]/8 text-[#8944ab]",
  };
  return colors[category] ?? "bg-black/[0.04] text-[#86868b]";
}
