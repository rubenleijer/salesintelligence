import { Badge, Card, SectionHeader } from "@/components/ui";
import { getTeamAiInsights, teams } from "@/lib/mock-data";

export default function InsightsPage() {
  const allInsights = teams.flatMap((t) =>
    getTeamAiInsights(t.id).map((i) => ({ ...i, teamName: t.name }))
  );

  const insightBorder = {
    alert: "border-l-[#ff3b30]",
    success: "border-l-[#34c759]",
    opportunity: "border-l-[#0071e3]",
  };

  const insightBadge = {
    alert: "danger" as const,
    success: "success" as const,
    opportunity: "info" as const,
  };

  const insightLabel = {
    alert: "Varning",
    success: "Framgång",
    opportunity: "Möjlighet",
  };

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-[32px] font-semibold tracking-tight text-[#1d1d1f]">
          AI-insikter
        </h1>
        <p className="mt-1 text-[15px] text-[#86868b]">
          Automatiska rekommendationer baserade på aktivitet, samtal och progression
        </p>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {allInsights.map((insight) => (
          <Card key={insight.id} className={`border-l-2 ${insightBorder[insight.type]}`}>
            <div className="mb-2 flex items-center gap-2">
              <Badge variant={insightBadge[insight.type]}>
                {insightLabel[insight.type]}
              </Badge>
              <span className="text-[11px] text-[#aeaeb2]">{insight.teamName}</span>
            </div>
            <h3 className="text-[15px] font-semibold text-[#1d1d1f]">{insight.title}</h3>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[#86868b]">
              {insight.description}
            </p>
            {insight.action && (
              <p className="mt-3 rounded-xl bg-black/[0.03] px-3.5 py-2.5 text-[13px] font-medium text-[#1d1d1f]">
                {insight.action}
              </p>
            )}
          </Card>
        ))}
      </div>

      <Card>
        <h3 className="text-[17px] font-semibold text-[#1d1d1f]">Kommande integrationer</h3>
        <p className="mt-2 text-[13px] leading-relaxed text-[#86868b]">
          AI-motorn kommer kunna analysera samtal från dialers, CRM-data och
          träningsresultat för att ge skarpare rekommendationer.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {["Aircall", "Telavox", "HubSpot", "Pipedrive", "Salesforce"].map((tool) => (
            <span
              key={tool}
              className="rounded-full bg-black/[0.04] px-3.5 py-1 text-[12px] font-medium text-[#86868b]"
            >
              {tool}
            </span>
          ))}
        </div>
      </Card>
    </div>
  );
}
