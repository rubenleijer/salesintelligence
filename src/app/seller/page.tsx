import Link from "next/link";
import { IconChevronRight } from "@/components/icons";
import {
  GameHeader,
  GameStatPill,
  QuestCard,
} from "@/components/seller/gamification";
import {
  Avatar,
  Card,
  RankBadge,
  SectionHeader,
} from "@/components/ui";
import {
  CURRENT_SELLER_ID,
  getLeaderboard,
  getSeller,
  getSellerQuests,
  getTeamJournal,
  trainingModules,
} from "@/lib/mock-data";
import { levelTitle } from "@/lib/utils";

export default function SellerHome() {
  const seller = getSeller(CURRENT_SELLER_ID)!;
  const leaderboard = getLeaderboard(seller.teamId);
  const teamFeed = getTeamJournal(seller.teamId).slice(0, 2);
  const quests = getSellerQuests(CURRENT_SELLER_ID);
  const nextModule = trainingModules.find((m) => !m.completed && !m.locked);
  const completedCount = trainingModules.filter((m) => m.completed).length;
  const activeQuests = quests.filter((q) => !q.completed);

  return (
    <div className="mx-auto max-w-lg px-5 pt-6">
      <div className="mb-5">
        <p className="text-[13px] text-[#86868b]">God morgon</p>
        <h1 className="text-[28px] font-bold tracking-tight text-[#1d1d1f]">
          {seller.name.split(" ")[0]}
        </h1>
      </div>

      <div className="mb-5">
        <GameHeader
          level={seller.level}
          levelTitle={levelTitle(seller.level)}
          xp={seller.xp}
          xpToNext={seller.xpToNextLevel}
          coins={seller.coins}
          streak={seller.streak}
        />
      </div>

      <SectionHeader title="Dagens uppdrag" />
      <div className="mb-5 space-y-2">
        {quests.map((quest) => (
          <QuestCard key={quest.id} quest={quest} />
        ))}
      </div>

      {activeQuests.length > 0 && (
        <p className="mb-5 text-center text-[12px] font-medium text-[#5856d6]">
          {activeQuests.length} uppdrag kvar idag —{" "}
          {activeQuests.reduce((a, q) => a + q.xpReward, 0)} XP att tjäna
        </p>
      )}

      {nextModule && (
        <Link href="/seller/train">
          <div
            className="mb-5 rounded-2xl bg-gradient-to-r from-[#0071e3] to-[#5856d6] p-4 text-white transition-transform active:scale-[0.98]"
          >
            <p className="text-[10px] font-bold uppercase tracking-widest text-white/60">
              Fortsätt träna
            </p>
            <p className="mt-1 text-[17px] font-bold">{nextModule.title}</p>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-[13px] text-white/70">
                {nextModule.progress > 0
                  ? `${nextModule.progress}% klart`
                  : `${nextModule.durationMinutes} min`}
                {" · "}+{nextModule.xpReward} XP
              </p>
              <IconChevronRight className="text-white/60" />
            </div>
          </div>
        </Link>
      )}

      <div className="mb-6 grid grid-cols-3 gap-2">
        <GameStatPill label="Samtal" value={seller.callsThisWeek} />
        <GameStatPill label="Möten" value={seller.meetingsBooked} />
        <GameStatPill label="Ranking" value={`#${seller.rank}`} accent />
      </div>

      <SectionHeader
        title="Leaderboard"
        action={
          <Link href="/seller/leaderboard" className="text-[13px] font-bold text-[#5856d6]">
            Tävla
          </Link>
        }
      />
      <Card className="mb-6 !p-0 overflow-hidden">
        {leaderboard.slice(0, 3).map((entry, i) => (
          <div
            key={entry.sellerId}
            className={`flex items-center gap-3 px-4 py-3 ${
              i > 0 ? "border-t border-black/[0.04]" : ""
            } ${entry.isCurrentUser ? "bg-[#5856d6]/5" : ""}`}
          >
            <RankBadge rank={entry.rank} />
            <Avatar initials={entry.avatar} size="sm" />
            <span className="flex-1 text-[15px] font-semibold text-[#1d1d1f]">
              {entry.name}
              {entry.isCurrentUser && (
                <span className="ml-1 text-[11px] font-normal text-[#5856d6]">du</span>
              )}
            </span>
            <span className="text-[13px] font-bold tabular-nums text-[#5856d6]">
              {entry.xp} XP
            </span>
          </div>
        ))}
      </Card>

      <SectionHeader
        title="Teamets wins"
        action={
          <Link href="/seller/journal" className="text-[13px] font-bold text-[#5856d6]">
            Dagbok
          </Link>
        }
      />
      <div className="space-y-2">
        {teamFeed.map((entry) => (
          <Card key={entry.id} className="!p-4">
            <p className="text-[15px] font-semibold text-[#1d1d1f]">{entry.title}</p>
            <p className="mt-1 text-[13px] leading-relaxed text-[#86868b] line-clamp-2">
              {entry.content}
            </p>
          </Card>
        ))}
      </div>

      <p className="mt-6 text-center text-[11px] text-[#aeaeb2]">
        {completedCount}/{trainingModules.length} moduler · {seller.coins} coins
      </p>
    </div>
  );
}
