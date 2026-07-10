"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(searchParams.get("error") ? "Inloggningen misslyckades" : "");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { data, error: authError } = await supabase.auth.signInWithPassword({
      email: email.toLowerCase(),
      password,
    });

    if (authError || !data.user) {
      setError("Fel e-post eller lösenord");
      setLoading(false);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", data.user.id)
      .single();

    const home =
      profile?.role === "COACH"
        ? "/coach"
        : profile?.role === "MANAGER"
          ? "/admin"
          : "/seller";

    router.push(home);
    router.refresh();
  }

  async function handleOAuth(provider: "google" | "apple") {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
      },
    });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fbfbfd] px-6">
      <div className="w-full max-w-sm">
        <h1 className="text-[28px] font-semibold tracking-tight text-[#1d1d1f]">
          Logga in
        </h1>
        <p className="mt-2 text-[15px] text-[#86868b]">
          All data lagras i molnet via Supabase.
        </p>

        <form onSubmit={handleLogin} className="mt-8 space-y-4">
          <div>
            <label className="text-[13px] font-medium text-[#86868b]">E-post</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="test@test.com"
              className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-4 py-3 text-[15px] outline-none focus:border-[#0071e3]"
              required
            />
          </div>
          <div>
            <label className="text-[13px] font-medium text-[#86868b]">Lösenord</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="test"
              className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-4 py-3 text-[15px] outline-none focus:border-[#0071e3]"
              required
            />
          </div>

          {error && <p className="text-[13px] text-[#ff3b30]">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#0071e3] py-3 text-[15px] font-medium text-white hover:bg-[#0077ed] disabled:opacity-50"
          >
            {loading ? "Loggar in..." : "Logga in"}
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-black/[0.06]" />
          <span className="text-[13px] text-[#aeaeb2]">eller</span>
          <div className="h-px flex-1 bg-black/[0.06]" />
        </div>

        <div className="space-y-2">
          <button
            onClick={() => handleOAuth("google")}
            className="w-full rounded-xl border border-black/[0.08] bg-white py-3 text-[15px] font-medium text-[#1d1d1f] hover:bg-black/[0.02]"
          >
            Fortsätt med Google
          </button>
          <button
            onClick={() => handleOAuth("apple")}
            className="w-full rounded-xl bg-[#1d1d1f] py-3 text-[15px] font-medium text-white hover:bg-black"
          >
            Fortsätt med Apple
          </button>
        </div>

        <p className="mt-8 text-center text-[13px] text-[#86868b]">
          Inget konto?{" "}
          <Link href="/register" className="font-medium text-[#0071e3]">
            Skapa konto
          </Link>
        </p>

        <p className="mt-4 rounded-xl bg-black/[0.03] p-3 text-center text-[11px] text-[#86868b]">
          Test: test@test.com / test (VD) · coach@test.com / test · seller@test.com / test
        </p>
      </div>
    </div>
  );
}
