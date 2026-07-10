import { cn } from "@/lib/utils";
import type { DailyQuest } from "@/lib/types";
import { IconCheck } from "@/components/icons";

export function GameHeader({
  level,
  levelTitle,
  xp,
  xpToNext,
  coins,
  streak,
}: {
  level: number;
  levelTitle: string;
  xp: number;
  xpToNext: number;
  coins: number;
  streak: number;
}) {
  const xpPercent = Math.min(100, Math.round((xp / xpToNext) * 100));

  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#5856d6] via-[#7c3aed] to-[#a855f7] p-5 text-white">
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-white/10" />
      <div className="absolute -bottom-4 -left-4 h-24 w-24 rounded-full bg-white/5" />

      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-white/60">
            Level {level}
          </p>
          <p className="text-[22px] font-bold tracking-tight">{levelTitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="rounded-full bg-white/15 px-3 py-1.5 text-center backdrop-blur-sm">
            <p className="text-[10px] font-medium text-white/60">Streak</p>
            <p className="text-[17px] font-bold tabular-nums">{streak}</p>
          </div>
          <div className="rounded-full bg-[#fbbf24]/20 px-3 py-1.5 text-center backdrop-blur-sm">
            <p className="text-[10px] font-medium text-[#fbbf24]/80">Coins</p>
            <p className="text-[17px] font-bold tabular-nums text-[#fbbf24]">{coins}</p>
          </div>
        </div>
      </div>

      <div className="relative mt-4">
        <div className="mb-1 flex justify-between text-[11px] font-medium text-white/60">
          <span>{xp} XP</span>
          <span>{xpToNext} XP</span>
        </div>
        <div className="h-2.5 overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] transition-all duration-700"
            style={{ width: `${xpPercent}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export function QuestCard({ quest }: { quest: DailyQuest }) {
  const progress = Math.min(100, Math.round((quest.progress / quest.target) * 100));

  return (
    <div
      className={cn(
        "rounded-2xl border-2 p-4 transition-all",
        quest.completed
          ? "border-[#34c759]/30 bg-[#34c759]/5"
          : "border-[#5856d6]/20 bg-white"
      )}
      style={
        !quest.completed
          ? { boxShadow: "0 2px 8px rgba(88,86,214,0.08)" }
          : undefined
      }
    >
      <div className="flex items-start gap-3">
        <div
          className={cn(
            "flex h-8 w-8 shrink-0 items-center justify-center rounded-full",
            quest.completed ? "bg-[#34c759] text-white" : "bg-[#5856d6]/10 text-[#5856d6]"
          )}
        >
          {quest.completed ? (
            <IconCheck className="w-4 h-4" />
          ) : (
            <span className="text-[13px] font-bold">{progress}%</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[15px] font-semibold text-[#1d1d1f]">{quest.title}</p>
          <p className="mt-0.5 text-[13px] text-[#86868b]">{quest.description}</p>
          {!quest.completed && (
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/[0.06]">
              <div
                className="h-full rounded-full bg-[#5856d6] transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
          )}
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[13px] font-bold text-[#5856d6]">+{quest.xpReward} XP</p>
          <p className="text-[11px] font-medium text-[#f59e0b]">+{quest.coinReward}</p>
        </div>
      </div>
    </div>
  );
}

export function GameStatPill({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl p-3.5 text-center",
        accent
          ? "bg-gradient-to-br from-[#5856d6] to-[#7c3aed] text-white"
          : "bg-white"
      )}
      style={
        !accent
          ? { boxShadow: "0 1px 3px rgba(0,0,0,0.04), 0 0 0 0.5px rgba(0,0,0,0.04)" }
          : undefined
      }
    >
      <p
        className={cn(
          "text-[22px] font-bold tabular-nums tracking-tight",
          accent ? "text-white" : "text-[#1d1d1f]"
        )}
      >
        {value}
      </p>
      <p
        className={cn(
          "mt-0.5 text-[10px] font-semibold uppercase tracking-wider",
          accent ? "text-white/60" : "text-[#86868b]"
        )}
      >
        {label}
      </p>
    </div>
  );
}
