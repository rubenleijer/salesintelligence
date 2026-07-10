"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ProfileMenu } from "@/components/ProfileMenu";
import { IconChart, IconHome } from "@/components/icons";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/seller", label: "Översikt", icon: IconHome },
  { href: "/seller/crm", label: "CRM", icon: IconChart },
];

export function SellerNav() {
  const pathname = usePathname();

  function isActive(href: string) {
    if (href === "/seller") return pathname === "/seller";
    if (href === "/seller/crm") {
      return pathname === "/seller/crm" || pathname.startsWith("/seller/crm/");
    }
    return pathname.startsWith(href);
  }

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4 px-4 py-3.5 md:px-8">
          <Link href="/seller" className="flex items-baseline gap-2">
            <span className="text-[17px] font-semibold tracking-tight text-[#151414]">
              Sales Intelligence
            </span>
            <span className="hidden text-[11px] font-medium uppercase tracking-[0.12em] text-[#767574] sm:inline">
              Acord
            </span>
          </Link>
          <nav className="hidden items-center gap-1 md:flex">
            {navItems.map((item) => {
              const active = isActive(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium transition-colors",
                    active
                      ? "bg-[#151414] text-white"
                      : "text-[#767574] hover:bg-black/[0.04] hover:text-[#151414]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <ProfileMenu />
        </div>
      </header>

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-black/[0.06] bg-white/95 backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-around px-2 pb-[env(safe-area-inset-bottom)] pt-1">
          {navItems.map((item) => {
            const active = isActive(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-6 py-2 text-[10px] font-medium transition-colors",
                  active ? "text-[#151414]" : "text-[#a8a6a5]"
                )}
              >
                <Icon className={cn("h-6 w-6", active && "stroke-[2.5px]")} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
