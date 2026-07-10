"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ProfileMenu } from "@/components/ProfileMenu";
import { IconChart, IconHome } from "@/components/icons";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/seller", label: "CRM", icon: IconHome },
  { href: "/seller/crm/new", label: "Ny kund", icon: IconChart },
];

export function SellerNav() {
  const pathname = usePathname();

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-black/[0.06] bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 md:px-8">
          <Link href="/seller" className="text-[17px] font-semibold text-[#1d1d1f]">
            Sales Intelligence
          </Link>
          <nav className="hidden items-center gap-2 md:flex">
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
                    "flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-medium",
                    active ? "bg-[#5856d6] text-white" : "text-[#86868b] hover:text-[#1d1d1f]"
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

      <nav className="fixed bottom-0 left-0 right-0 z-30 border-t border-black/[0.06] bg-white/90 backdrop-blur-xl md:hidden">
        <div className="mx-auto flex max-w-lg items-center justify-around px-2 pb-[env(safe-area-inset-bottom)] pt-1">
          {navItems.map((item) => {
            const active =
              item.href === "/seller"
                ? pathname === "/seller" ||
                  (pathname.startsWith("/seller/crm/") && pathname !== "/seller/crm/new")
                : pathname.startsWith(item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-0.5 px-4 py-2 text-[10px] font-medium",
                  active ? "text-[#5856d6]" : "text-[#aeaeb2]"
                )}
              >
                <Icon className="h-6 w-6" />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
