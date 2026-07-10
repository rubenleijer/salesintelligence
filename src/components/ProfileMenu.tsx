"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { IconUser } from "@/components/icons";
import { getRoleLabel } from "@/lib/auth";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

type Profile = {
  name: string;
  email: string;
  role: string;
};

export function ProfileMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  async function loadProfile() {
    const supabase = createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data } = await supabase
      .from("profiles")
      .select("name, email, role")
      .eq("id", user.id)
      .single();

    if (data) {
      setProfile({
        name: data.name,
        email: data.email,
        role: data.role,
      });
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    setOpen(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Profilinställningar"
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-full bg-[#e8e8ed] text-[#86868b] transition-colors hover:bg-[#dcdce3]",
          open && "ring-2 ring-[#2B328C]/25"
        )}
      >
        <IconUser className="h-5 w-5" />
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/20 md:bg-transparent"
            onClick={() => setOpen(false)}
            aria-hidden
          />
          <div
            className={cn(
              "z-50 overflow-hidden rounded-2xl bg-white shadow-xl",
              "fixed inset-x-4 bottom-4 md:absolute md:inset-x-auto md:bottom-auto md:right-0 md:top-full md:mt-2 md:w-80",
              "border border-black/[0.06]"
            )}
            style={{ boxShadow: "0 8px 40px rgba(0,0,0,0.12)" }}
          >
            <div className="border-b border-black/[0.06] px-5 py-4">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#86868b]">
                Profilinställningar
              </p>
              <p className="mt-2 text-[17px] font-semibold text-[#1d1d1f]">
                {profile?.name ?? "—"}
              </p>
              <p className="text-[13px] text-[#86868b]">{profile?.email ?? ""}</p>
              <span className="mt-2 inline-block rounded-full bg-black/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-[#86868b]">
                {getRoleLabel(profile?.role)}
              </span>
            </div>

            <div className="px-5 py-4">
              <p className="text-[13px] leading-relaxed text-[#86868b]">
                Du är inloggad som {getRoleLabel(profile?.role)?.toLowerCase()}.
                Andra roller är låsta tills du loggar ut.
              </p>
            </div>

            <div className="border-t border-black/[0.06] p-3">
              <button
                type="button"
                onClick={handleLogout}
                disabled={loggingOut}
                className="w-full rounded-xl bg-[#ff3b30]/10 py-3 text-[15px] font-medium text-[#ff3b30] hover:bg-[#ff3b30]/15 disabled:opacity-50"
              >
                {loggingOut ? "Loggar ut..." : "Logga ut"}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
