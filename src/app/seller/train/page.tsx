import { IconCheck, IconLock } from "@/components/icons";
import { GameStatPill } from "@/components/seller/gamification";
import { Button, Card, ProgressBar } from "@/components/ui";
import { trainingModules } from "@/lib/mock-data";
import { categoryColor, categoryLabel } from "@/lib/utils";

export default function TrainPage() {
  const completed = trainingModules.filter((m) => m.completed).length;
  const totalXp = trainingModules
    .filter((m) => m.completed)
    .reduce((a, m) => a + m.xpReward, 0);

  return (
    <div className="mx-auto max-w-lg px-5 pt-6">
      <h1 className="text-[28px] font-bold tracking-tight text-[#1d1d1f]">
        Träningspass
      </h1>
      <p className="mt-1 text-[15px] text-[#86868b]">
        Lås upp nya nivåer genom att klara moduler
      </p>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <GameStatPill label="Avklarade" value={`${completed}/${trainingModules.length}`} accent />
        <GameStatPill label="XP intjänat" value={totalXp} />
      </div>

      <Card className="mt-4">
        <ProgressBar value={(completed / trainingModules.length) * 100} color="bg-[#5856d6]" />
        <p className="mt-2 text-center text-[12px] font-medium text-[#86868b]">
          {trainingModules.length - completed} moduler kvar att låsa upp
        </p>
      </Card>

      <div className="relative mt-8">
        <div className="absolute left-[22px] top-0 bottom-0 w-0.5 bg-gradient-to-b from-[#5856d6] via-[#5856d6]/30 to-transparent" />

        <div className="space-y-4">
          {trainingModules.map((module, index) => (
            <div key={module.id} className="relative flex gap-4">
              <div
                className={`relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${
                  module.completed
                    ? "bg-[#34c759] text-white shadow-lg shadow-[#34c759]/30"
                    : module.locked
                      ? "bg-black/[0.06] text-[#aeaeb2]"
                      : "bg-[#5856d6] text-white shadow-lg shadow-[#5856d6]/30"
                }`}
              >
                {module.completed ? (
                  <IconCheck className="w-5 h-5" />
                ) : module.locked ? (
                  <IconLock className="w-4 h-4" />
                ) : (
                  index + 1
                )}
              </div>

              <Card
                className={`flex-1 !p-4 ${module.locked ? "opacity-40" : ""} ${
                  module.completed ? "!bg-[#34c759]/5" : ""
                }`}
              >
                <div className="flex items-center gap-2">
                  <h3 className="text-[15px] font-bold text-[#1d1d1f]">{module.title}</h3>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${categoryColor(module.category)}`}
                  >
                    {categoryLabel(module.category)}
                  </span>
                </div>
                <p className="mt-1 text-[13px] text-[#86868b]">{module.description}</p>
                <p className="mt-2 text-[12px] font-semibold text-[#5856d6]">
                  +{module.xpReward} XP · {module.durationMinutes} min
                </p>
                {module.progress > 0 && !module.completed && (
                  <ProgressBar value={module.progress} color="bg-[#5856d6]" className="mt-2" />
                )}
                {!module.locked && !module.completed && (
                  <Button className="mt-3 w-full !rounded-xl !bg-[#5856d6] hover:!bg-[#4f4ed8]">
                    {module.progress > 0 ? "Fortsätt" : "Starta"}
                  </Button>
                )}
              </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
