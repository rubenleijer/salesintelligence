"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { RegisterForm } from "../coach/page";

export default function RegisterSellerPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const supabase = createClient();
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: email.toLowerCase(),
      password,
      options: { data: { name, role: "SELLER" } },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      await supabase.from("profiles").update({ role: "SELLER", name }).eq("id", data.user.id);
    }

    router.push("/seller");
  }

  async function handleOAuth(provider: "google" | "apple") {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        queryParams: { role: "SELLER" },
      },
    });
  }

  return (
    <RegisterForm
      title="Skapa säljar-konto"
      subtitle="Träna, hantera kunder och tävla mot teamet"
      name={name}
      setName={setName}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      error={error}
      loading={loading}
      onSubmit={handleSubmit}
    >
      <div className="mt-6 space-y-2">
        <button
          type="button"
          onClick={() => handleOAuth("google")}
          className="w-full rounded-xl border border-black/[0.08] py-3 text-[15px] font-medium"
        >
          Registrera med Google
        </button>
        <button
          type="button"
          onClick={() => handleOAuth("apple")}
          className="w-full rounded-xl bg-[#1d1d1f] py-3 text-[15px] font-medium text-white"
        >
          Registrera med Apple
        </button>
        <button
          type="button"
          onClick={() => alert("BankID-integration kopplas till molntjänst i produktion")}
          className="w-full rounded-xl border-2 border-[#0071e3] py-3 text-[15px] font-medium text-[#0071e3]"
        >
          Registrera med BankID
        </button>
      </div>
    </RegisterForm>
  );
}
