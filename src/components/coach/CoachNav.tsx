"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { IconChart, IconSparkles, IconUsers } from "@/components/icons";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/coach", label: "Översikt", icon: IconChart },
  { href: "/coach/companies/new", label: "Företag", icon: IconUsers },
  { href: "/coach/messages", label: "Kommunikation", icon: IconSparkles },
];

export function CoachNav() {
  const pathname = usePathname();

  return (
    <header
      className="sticky top-0 z-50 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl backdrop-saturate-150"
    >
      <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
        <Link href="/coach" className="text-[17px] font-semibold tracking-tight text-[#1d1d1f]">
          Sales Intelligence
        </Link>
        <nav className="hidden items-center gap-0.5 md:flex">
          {navItems.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-[#1d1d1f] text-white"
                    : "text-[#86868b] hover:text-[#1d1d1f]"
                )}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
        <Link
          href="/seller"
          className="text-[13px] font-medium text-[#0071e3] hover:text-[#0077ed]"
        >
          Säljvy
        </Link>
      </div>
    </header>
  );
}
