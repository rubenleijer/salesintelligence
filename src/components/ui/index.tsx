import { cn } from "@/lib/utils";

export function Card({
  children,
  className,
  hover,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl bg-white p-5",
        hover && "transition-shadow duration-300 hover:shadow-md",
        className
      )}
      style={{
        boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.04)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function ProgressBar({
  value,
  className,
  color = "bg-[#0071e3]",
}: {
  value: number;
  className?: string;
  color?: string;
}) {
  return (
    <div className={cn("h-1 w-full overflow-hidden rounded-full bg-black/[0.06]", className)}>
      <div
        className={cn("h-full rounded-full transition-all duration-700 ease-out", color)}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      />
    </div>
  );
}

export function Badge({
  children,
  variant = "default",
}: {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "danger" | "info";
}) {
  const variants = {
    default: "bg-black/[0.04] text-[#1d1d1f]",
    success: "bg-[#34c759]/10 text-[#248a3d]",
    warning: "bg-[#ff9500]/10 text-[#c93400]",
    danger: "bg-[#ff3b30]/10 text-[#d70015]",
    info: "bg-[#0071e3]/10 text-[#0071e3]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium tracking-wide",
        variants[variant]
      )}
    >
      {children}
    </span>
  );
}

export function Avatar({
  initials,
  size = "md",
}: {
  initials: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "h-8 w-8 text-[11px]",
    md: "h-10 w-10 text-xs",
    lg: "h-16 w-16 text-base",
  };
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-[#1d1d1f] font-medium text-white",
        sizes[size]
      )}
    >
      {initials}
    </div>
  );
}

export function StatCard({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub?: string;
}) {
  return (
    <Card>
      <span className="text-[13px] font-medium text-[#86868b]">{label}</span>
      <span className="mt-1 block text-[28px] font-semibold tracking-tight text-[#1d1d1f] leading-none">
        {value}
      </span>
      {sub && <span className="mt-1.5 block text-xs text-[#aeaeb2]">{sub}</span>}
    </Card>
  );
}

export function XpRing({
  level,
  progress,
  size = 48,
}: {
  level: number;
  progress: number;
  size?: number;
}) {
  const stroke = 2.5;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#0071e3"
          strokeWidth={stroke}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
      </svg>
      <span className="absolute text-[11px] font-semibold text-[#1d1d1f]">{level}</span>
    </div>
  );
}

export function StreakBadge({ days }: { days: number }) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-[#ff9500]/10 px-3 py-1 text-[13px] font-semibold text-[#c93400]">
      <span className="h-1.5 w-1.5 rounded-full bg-[#ff9500]" />
      {days} dagar
    </div>
  );
}

export function SectionHeader({
  title,
  action,
}: {
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-[17px] font-semibold tracking-tight text-[#1d1d1f]">{title}</h2>
      {action}
    </div>
  );
}

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="flex rounded-[10px] bg-black/[0.04] p-0.5">
      {options.map((opt) => (
        <button
          key={opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            "flex-1 rounded-[8px] py-2 text-[13px] font-medium transition-all duration-200",
            value === opt.value
              ? "bg-white text-[#1d1d1f] shadow-sm"
              : "text-[#86868b] hover:text-[#1d1d1f]"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

export function Button({
  children,
  variant = "primary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
}) {
  const variants = {
    primary: "bg-[#0071e3] text-white hover:bg-[#0077ed]",
    secondary: "bg-black/[0.04] text-[#1d1d1f] hover:bg-black/[0.08]",
    ghost: "text-[#0071e3] hover:bg-[#0071e3]/5",
  };
  return (
    <button
      className={cn(
        "rounded-full px-5 py-2.5 text-[15px] font-medium transition-colors duration-200",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function RankBadge({ rank }: { rank: number }) {
  const colors: Record<number, string> = {
    1: "text-[#1d1d1f] font-bold",
    2: "text-[#86868b] font-semibold",
    3: "text-[#aeaeb2] font-semibold",
  };
  return (
    <span className={cn("w-7 text-center text-sm tabular-nums", colors[rank] ?? "text-[#aeaeb2]")}>
      {rank}
    </span>
  );
}
