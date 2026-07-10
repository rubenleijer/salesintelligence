import Link from "next/link";
import {
  IconAcademic,
  IconChart,
  IconChevronRight,
  IconSparkles,
  IconTrophy,
} from "@/components/icons";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-[#fbfbfd]">
      <header className="border-b border-black/[0.06] bg-white/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-6 py-4">
          <span className="text-[17px] font-semibold tracking-tight text-[#1d1d1f]">
            Sales Intelligence
          </span>
          <span className="text-[13px] text-[#86868b]">Adviser Partner</span>
        </div>
      </header>

      <main className="mx-auto flex max-w-5xl flex-1 flex-col items-center justify-center px-6 py-20 text-center">
        <p className="mb-4 text-[13px] font-medium uppercase tracking-widest text-[#86868b]">
          Koncepttest
        </p>
        <h1 className="max-w-2xl text-[48px] font-semibold leading-[1.08] tracking-tight text-[#1d1d1f] sm:text-[56px]">
          Säljträning som aldrig tar slut.
        </h1>
        <p className="mt-5 max-w-lg text-[19px] leading-relaxed text-[#86868b]">
          Håll momentum mellan utbildningstillfällena med träning, tävlingar
          och AI-drivna insikter.
        </p>

        <div className="mt-14 grid w-full max-w-3xl gap-4 sm:grid-cols-3">
          <Link
            href="/coach"
            className="group rounded-2xl bg-white p-7 text-left transition-shadow duration-300 hover:shadow-lg"
            style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.04)" }}
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#1d1d1f] text-white">
              <IconAcademic className="w-5 h-5" />
            </div>
            <h2 className="text-[19px] font-semibold tracking-tight text-[#1d1d1f]">
              Coach
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#86868b]">
              Kundföretag, affärsdata och AI-insikter.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-[14px] font-medium text-[#0071e3]">
              Öppna <IconChevronRight />
            </span>
          </Link>

          <Link
            href="/seller"
            className="group rounded-2xl bg-white p-7 text-left transition-shadow duration-300 hover:shadow-lg"
            style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.04)" }}
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#5856d6] to-[#7c3aed] text-white">
              <IconTrophy className="w-5 h-5" />
            </div>
            <h2 className="text-[19px] font-semibold tracking-tight text-[#1d1d1f]">
              Säljare
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#86868b]">
              Träna, tävla, samla XP och coins.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-[14px] font-medium text-[#5856d6]">
              Öppna <IconChevronRight />
            </span>
          </Link>

          <Link
            href="/admin"
            className="group rounded-2xl bg-white p-7 text-left transition-shadow duration-300 hover:shadow-lg"
            style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.04)" }}
          >
            <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#0071e3] text-white">
              <IconChart className="w-5 h-5" />
            </div>
            <h2 className="text-[19px] font-semibold tracking-tight text-[#1d1d1f]">
              Chef / VD
            </h2>
            <p className="mt-2 text-[14px] leading-relaxed text-[#86868b]">
              ROI, bonusstatus och teamöversikt.
            </p>
            <span className="mt-3 inline-flex items-center gap-1 text-[14px] font-medium text-[#0071e3]">
              Öppna <IconChevronRight />
            </span>
          </Link>
        </div>

        <p className="mt-8 text-center text-[13px] text-[#86868b]">
          <Link href="/login" className="font-medium text-[#0071e3]">
            Logga in
          </Link>
          {" · "}
          <Link href="/register" className="font-medium text-[#0071e3]">
            Skapa konto
          </Link>
        </p>

        <div className="mt-20 grid max-w-3xl gap-10 text-left sm:grid-cols-3">
          {[
            {
              icon: IconAcademic,
              title: "Gamification",
              desc: "XP, nivåer, badges och streaks som motiverar daglig träning.",
            },
            {
              icon: IconTrophy,
              title: "Tävling",
              desc: "Leaderboards på alla fronter, kopplat till bonusar via chefen.",
            },
            {
              icon: IconSparkles,
              title: "AI-insikter",
              desc: "Automatisk analys av samtal och rekommendationer till coachen.",
            },
          ].map((f) => (
            <div key={f.title}>
              <f.icon className="mb-3 h-6 w-6 text-[#86868b]" />
              <h3 className="text-[17px] font-semibold text-[#1d1d1f]">{f.title}</h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-[#86868b]">{f.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
