"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function RegisterCoachPage() {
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
      options: {
        data: { name, role: "COACH" },
      },
    });

    if (signUpError) {
      setError(signUpError.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      await supabase.from("profiles").update({ role: "COACH", name }).eq("id", data.user.id);
    }

    router.push("/coach/companies/new");
  }

  return (
    <RegisterForm
      title="Skapa coach-konto"
      subtitle="Du kan lägga till kundföretag efter registrering"
      name={name}
      setName={setName}
      email={email}
      setEmail={setEmail}
      password={password}
      setPassword={setPassword}
      error={error}
      loading={loading}
      onSubmit={handleSubmit}
    />
  );
}

export function RegisterForm({
  title,
  subtitle,
  name,
  setName,
  email,
  setEmail,
  password,
  setPassword,
  error,
  loading,
  onSubmit,
  children,
}: {
  title: string;
  subtitle: string;
  name: string;
  setName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  password: string;
  setPassword: (v: string) => void;
  error: string;
  loading: boolean;
  onSubmit: (e: React.FormEvent) => void;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fbfbfd] px-6 py-12">
      <div className="w-full max-w-sm">
        <Link href="/register" className="text-[13px] font-medium text-[#0071e3]">
          Tillbaka
        </Link>
        <h1 className="mt-4 text-[28px] font-semibold tracking-tight text-[#1d1d1f]">
          {title}
        </h1>
        <p className="mt-2 text-[15px] text-[#86868b]">{subtitle}</p>

        {children}

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          <Field label="Namn" value={name} onChange={setName} />
          <Field label="E-post" type="email" value={email} onChange={setEmail} />
          <Field label="Lösenord" type="password" value={password} onChange={setPassword} />
          {error && <p className="text-[13px] text-[#ff3b30]">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#0071e3] py-3 text-[15px] font-medium text-white disabled:opacity-50"
          >
            {loading ? "Skapar konto..." : "Skapa konto"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  type?: string;
}) {
  return (
    <div>
      <label className="text-[13px] font-medium text-[#86868b]">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1 w-full rounded-xl border border-black/[0.08] bg-white px-4 py-3 text-[15px] outline-none focus:border-[#0071e3]"
        required
      />
    </div>
  );
}
