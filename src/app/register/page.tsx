import Link from "next/link";
import { IconChevronRight } from "@/components/icons";

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#fbfbfd] px-6">
      <div className="w-full max-w-md">
        <h1 className="text-[28px] font-semibold tracking-tight text-[#1d1d1f]">
          Skapa konto
        </h1>
        <p className="mt-2 text-[15px] text-[#86868b]">
          Välj din roll. Allt lagras säkert i Supabase molnet.
        </p>

        <div className="mt-8 space-y-3">
          {[
            {
              href: "/register/coach",
              title: "Säljcoach",
              desc: "Lägg till företag, team och utbildningar",
            },
            {
              href: "/register/seller",
              title: "Säljare",
              desc: "Träna, CRM och gamification",
            },
            {
              href: "/register/manager",
              title: "VD / Säljchef",
              desc: "Verifiera med org.nummer och BankID",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center justify-between rounded-2xl bg-white p-5 transition-shadow hover:shadow-md"
              style={{
                boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.04)",
              }}
            >
              <div>
                <p className="text-[17px] font-semibold text-[#1d1d1f]">{item.title}</p>
                <p className="mt-0.5 text-[13px] text-[#86868b]">{item.desc}</p>
              </div>
              <IconChevronRight className="text-[#aeaeb2]" />
            </Link>
          ))}
        </div>

        <p className="mt-8 text-center text-[13px] text-[#86868b]">
          Har du redan konto?{" "}
          <Link href="/login" className="font-medium text-[#0071e3]">
            Logga in
          </Link>
        </p>
      </div>
    </div>
  );
}
