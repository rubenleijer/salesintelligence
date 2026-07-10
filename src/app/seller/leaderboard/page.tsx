import { Avatar, Card, RankBadge } from "@/components/ui";
import { CURRENT_SELLER_ID, getLeaderboard, getSeller } from "@/lib/mock-data";

export default function LeaderboardPage() {
  const seller = getSeller(CURRENT_SELLER_ID)!;
  const leaderboard = getLeaderboard(seller.teamId);

  const challenges = [
    { title: "Flest samtal", leader: "Erik Johansson", value: "47", reward: "100 coins" },
    { title: "Längsta streak", leader: "Erik Johansson", value: "14 dagar", reward: "Streak Master badge" },
    { title: "Flest möten", leader: "Erik Johansson", value: "8", reward: "75 XP" },
    { title: "Bäst konvertering", leader: "Lisa Andersson", value: "17%", reward: "50 coins" },
  ];

  return (
    <div className="mx-auto max-w-lg px-5 pt-6">
      <h1 className="text-[28px] font-bold tracking-tight text-[#1d1d1f]">
        Tävlingar
      </h1>
      <p className="mt-1 text-[15px] text-[#86868b]">
        Tävla mot teamet — vinnare får bonus
      </p>

      <div className="mt-5 grid grid-cols-2 gap-2">
        {challenges.map((c) => (
          <div
            key={c.title}
            className="rounded-2xl border-2 border-[#5856d6]/15 bg-white p-4"
            style={{ boxShadow: "0 2px 8px rgba(88,86,214,0.06)" }}
          >
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#86868b]">
              {c.title}
            </p>
            <p className="mt-2 text-[15px] font-bold text-[#1d1d1f]">{c.leader}</p>
            <p className="text-[13px] font-semibold text-[#5856d6]">{c.value}</p>
            <p className="mt-2 text-[10px] font-medium text-[#f59e0b]">{c.reward}</p>
          </div>
        ))}
      </div>

      <h2 className="mb-3 mt-8 text-[17px] font-bold text-[#1d1d1f]">
        Total leaderboard
      </h2>
      <Card className="!p-0 overflow-hidden">
        {leaderboard.map((entry, i) => (
          <div
            key={entry.sellerId}
            className={`flex items-center gap-3 px-4 py-4 ${
              i > 0 ? "border-t border-black/[0.04]" : ""
            } ${entry.isCurrentUser ? "bg-gradient-to-r from-[#5856d6]/10 to-transparent" : ""}`}
          >
            <RankBadge rank={entry.rank} />
            <Avatar initials={entry.avatar} />
            <div className="flex-1">
              <p className="text-[15px] font-bold text-[#1d1d1f]">
                {entry.name}
                {entry.isCurrentUser && (
                  <span className="ml-1 text-[11px] font-normal text-[#5856d6]">du</span>
                )}
              </p>
              <p className="text-[11px] text-[#86868b]">
                {entry.xp} XP · {entry.streak}d streak
              </p>
            </div>
            {entry.rank <= 3 && (
              <span className="rounded-full bg-[#fbbf24]/15 px-2 py-0.5 text-[10px] font-bold text-[#c93400]">
                TOP {entry.rank}
              </span>
            )}
          </div>
        ))}
      </Card>

      <div className="mt-4 rounded-2xl bg-gradient-to-br from-[#5856d6] to-[#7c3aed] p-5 text-center text-white">
        <p className="text-[15px] font-bold">Veckovinnare</p>
        <p className="mt-1 text-[13px] text-white/70">
          Badge + bonuspoäng. Chefen kopplar resultat till bonusar.
        </p>
      </div>
    </div>
  );
}
