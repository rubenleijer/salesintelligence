import { cn } from "@/lib/utils";
import type { Company } from "@/lib/types";

export function CompanyLogo({
  company,
  size = "md",
}: {
  company: Company;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "h-10 w-10 text-xs",
    md: "h-14 w-14 text-sm",
    lg: "h-20 w-20 text-lg",
  };

  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-2xl font-semibold text-white",
        sizes[size]
      )}
      style={{ backgroundColor: company.brandColor }}
    >
      {company.logo}
    </div>
  );
}

export function CompanyHeader({
  company,
  teamName,
  program,
}: {
  company: Company;
  teamName: string;
  program: string;
}) {
  return (
    <div className="flex items-start gap-5">
      <CompanyLogo company={company} size="lg" />
      <div className="flex-1">
        <p className="text-[13px] font-medium text-[#86868b]">{company.industry}</p>
        <h1 className="text-[32px] font-semibold tracking-tight text-[#1d1d1f]">
          {company.name}
        </h1>
        <p className="mt-0.5 text-[15px] text-[#86868b]">
          {teamName} · {program}
        </p>
        <div className="mt-3 flex flex-wrap gap-4 text-[13px] text-[#86868b]">
          <span>{company.contactName}, {company.contactRole}</span>
          <span>{company.employees} anställda</span>
          <span>{company.salesCycleDays} dagars säljcykel</span>
        </div>
      </div>
    </div>
  );
}
