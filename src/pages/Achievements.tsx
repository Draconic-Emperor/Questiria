import { AppShell } from "@/components/AppShell";
import { CharacterGate } from "@/components/CharacterGate";
import { StatTile, XpBar } from "@/components/ascension";
import { api } from "@/convex/_generated/api";
import {
  ACHIEVEMENTS,
  achievementProgress,
  formatNumber,
  type AchievementIcon,
} from "@/lib/game-core";
import { useCharacter } from "@/hooks/use-character";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  Calendar,
  Crown,
  Flame,
  Gem,
  Layers,
  Lock,
  Medal,
  TrendingUp,
  Trophy,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<AchievementIcon, LucideIcon> = {
  medal: Medal,
  "trending-up": TrendingUp,
  layers: Layers,
  crown: Crown,
  flame: Flame,
  calendar: Calendar,
  trophy: Trophy,
  gem: Gem,
};

function formatDate(ms: number | null): string {
  if (ms === null) return "";
  return new Date(ms).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function AchievementCard({
  def,
  unlocked,
  unlockedAt,
  progress,
  index,
}: {
  def: (typeof ACHIEVEMENTS)[number];
  unlocked: boolean;
  unlockedAt: number | null;
  progress: { current: number; goal: number } | null;
  index: number;
}) {
  const Icon = ICON_MAP[def.icon] ?? Medal;
  const percent = progress ? (progress.current / progress.goal) * 100 : 0;

  return (
    <motion.article
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.04 }}
      className={`panel relative overflow-hidden rounded-xl p-4 ${
        unlocked ? "border-[#d4af37]/60" : ""
      }`}
    >
      {unlocked && (
        <div
          aria-hidden="true"
          className="aura-gold pointer-events-none absolute -top-12 -right-12 size-32"
        />
      )}
      <div className="relative flex items-start gap-3">
        <div
          className={`flex size-12 shrink-0 items-center justify-center rounded-lg border ${
            unlocked
              ? "border-[#d4af37]/60 bg-[#d4af37]/15 text-[#e8c95c]"
              : "border-border bg-secondary/60 text-muted-foreground/50"
          }`}
        >
          {unlocked ? (
            <Icon className="size-6" strokeWidth={1.8} />
          ) : (
            <Lock className="size-5" strokeWidth={1.8} />
          )}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <h3
              className={`font-display text-sm font-bold tracking-[0.08em] ${
                unlocked ? "text-[#e8c95c]" : "text-foreground/70"
              }`}
            >
              {def.name}
            </h3>
            {unlocked ? (
              <span className="shrink-0 text-[10px] whitespace-nowrap text-muted-foreground">
                {formatDate(unlockedAt)}
              </span>
            ) : null}
          </div>
          <p className="mt-0.5 text-xs text-muted-foreground">{def.description}</p>

          {!unlocked && progress ? (
            <div className="mt-2.5">
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>
                  {formatNumber(progress.current)} / {formatNumber(progress.goal)}
                </span>
                <span>{Math.floor(percent)}%</span>
              </div>
              <XpBar percent={percent} className="mt-1 h-1.5" />
            </div>
          ) : null}
        </div>
      </div>
    </motion.article>
  );
}

function AchievementsContent() {
  const { character } = useCharacter();
  const achievements = useQuery(api.achievements.listMyAchievements, {});
  const list =
    achievements ??
    ACHIEVEMENTS.map((def) => ({
      ...def,
      unlocked: false,
      unlockedAt: null as number | null,
    }));

  const unlockedCount = list.filter((a) => a.unlocked).length;
  const total = list.length;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-xl font-bold tracking-[0.08em]">
          Honors
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Markers of your ascent — {unlockedCount} of {total} claimed.
        </p>
      </div>

      {/* Summary stats */}
      <section aria-label="Summary" className="grid grid-cols-2 gap-3">
        <StatTile
          icon={<Trophy className="size-4" />}
          value={`${unlockedCount}/${total}`}
          label="Unlocked"
        />
        <StatTile
          icon={<Gem className="size-4" />}
          value={formatNumber(character?.totalXp ?? 0)}
          label="Total XP"
        />
      </section>

      <div className="space-y-2.5">
        {list.map((a, index) => (
          <AchievementCard
            key={a.id}
            def={a}
            unlocked={a.unlocked}
            unlockedAt={a.unlockedAt}
            progress={
              character
                ? achievementProgress(a.id, {
                    totalQuests: character.totalQuests,
                    level: character.level,
                    streak: character.streak,
                    totalXp: character.totalXp,
                  })
                : null
            }
            index={index}
          />
        ))}
      </div>

      <p className="pt-2 text-center text-xs text-muted-foreground">
        Honors are awarded automatically as you complete quests and milestones.
      </p>
    </div>
  );
}

export default function Achievements() {
  return (
    <CharacterGate>
      <AppShell>
        <AchievementsContent />
      </AppShell>
    </CharacterGate>
  );
}
