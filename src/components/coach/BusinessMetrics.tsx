import { Card } from "@/components/ui";
import type { TeamBusinessMetrics } from "@/lib/types";
import { formatCurrency, formatCurrencyFull } from "@/lib/utils";

export function BusinessMetrics({
  metrics,
  compact,
}: {
  metrics: TeamBusinessMetrics;
  compact?: boolean;
}) {
  const items = [
    {
      label: "Snitt affär",
      value: formatCurrency(metrics.avgDealValue),
      detail: formatCurrencyFull(metrics.avgDealValue),
    },
    {
      label: "Avslutsfrekvens",
      value: `${metrics.closeRate}%`,
      detail: "Baserat på senaste 90 dagarna",
    },
    {
      label: "Beräknad omsättning",
      value: formatCurrency(metrics.projectedMonthlyRevenue),
      detail: "Denna månad",
      highlight: true,
    },
    {
      label: "Pipeline",
      value: formatCurrency(metrics.pipelineValue),
      detail: `${metrics.activeDeals} aktiva affärer`,
    },
  ];

  if (compact) {
    return (
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {items.map((item) => (
          <Card key={item.label}>
            <span className="text-[13px] font-medium text-[#86868b]">{item.label}</span>
            <span
              className={`mt-1 block text-[24px] font-semibold tracking-tight leading-none ${
                item.highlight ? "text-[#0071e3]" : "text-[#1d1d1f]"
              }`}
            >
              {item.value}
            </span>
            <span className="mt-1.5 block text-[11px] text-[#aeaeb2]">{item.detail}</span>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <Card key={item.label}>
            <span className="text-[13px] font-medium text-[#86868b]">{item.label}</span>
            <span
              className={`mt-1 block text-[28px] font-semibold tracking-tight leading-none ${
                item.highlight ? "text-[#0071e3]" : "text-[#1d1d1f]"
              }`}
            >
              {item.value}
            </span>
            <span className="mt-1.5 block text-[11px] text-[#aeaeb2]">{item.detail}</span>
          </Card>
        ))}
      </div>

      <Card className="!bg-[#f5f5f7]">
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <p className="text-[13px] font-medium text-[#86868b]">Möten denna vecka</p>
            <p className="mt-1 text-[21px] font-semibold text-[#1d1d1f]">
              {metrics.meetingsThisWeek}
            </p>
          </div>
          <div>
            <p className="text-[13px] font-medium text-[#86868b]">Omsättning per säljare</p>
            <p className="mt-1 text-[21px] font-semibold text-[#1d1d1f]">
              {formatCurrency(metrics.revenuePerSeller)}/mån
            </p>
          </div>
          <div>
            <p className="text-[13px] font-medium text-[#86868b]">Kvartalsprognos</p>
            <p className="mt-1 text-[21px] font-semibold text-[#0071e3]">
              {formatCurrency(metrics.projectedQuarterlyRevenue)}
            </p>
          </div>
        </div>
        <p className="mt-4 border-t border-black/[0.06] pt-4 text-[13px] text-[#86868b]">
          Beräkning: {metrics.meetingsThisWeek} möten/vecka × {metrics.closeRate}% avslut ×{" "}
          {formatCurrency(metrics.avgDealValue)} snittaffär. Utbildnings-ROI:{" "}
          <span className="font-medium text-[#34c759]">{metrics.trainingROI}%</span>
        </p>
      </Card>
    </div>
  );
}
