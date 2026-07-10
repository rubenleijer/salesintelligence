"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  IconAcademic,
  IconChart,
  IconHome,
  IconJournal,
  IconTrophy,
} from "@/components/icons";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/seller", label: "Hem", icon: IconHome },
  { href: "/seller/crm", label: "CRM", icon: IconChart },
  { href: "/seller/train", label: "Träna", icon: IconAcademic },
  { href: "/seller/leaderboard", label: "Tävla", icon: IconTrophy },
  { href: "/seller/journal", label: "Dagbok", icon: IconJournal },
];

export function SellerNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 border-t border-black/[0.06] bg-white/80 backdrop-blur-xl backdrop-saturate-150">
      <div className="mx-auto flex max-w-lg items-center justify-around px-2 pb-[env(safe-area-inset-bottom)] pt-1">
        {navItems.map((item) => {
          const active =
            item.href === "/seller"
              ? pathname === "/seller"
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-3 py-2 text-[10px] font-medium transition-colors",
                active ? "text-[#0071e3]" : "text-[#aeaeb2]"
              )}
            >
              <Icon className="w-6 h-6" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
