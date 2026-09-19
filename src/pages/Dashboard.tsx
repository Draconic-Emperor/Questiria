import {
  AvatarGlyph,
  ClassGlyph,
  RankBadge,
  StatTile,
  XpBar,
} from "@/components/ascension";
import { AppShell } from "@/components/AppShell";
import { CharacterGate } from "@/components/CharacterGate";
import { GameFeedbackProvider } from "@/components/GameFeedback";
import { QuestCard, type QuestCardData } from "@/components/QuestCard";
import { WeeklyChart } from "@/components/WeeklyChart";
import { api } from "@/convex/_generated/api";
import { dayKey, formatNumber, levelProgress } from "@/lib/game-core";
import { useCharacter } from "@/hooks/use-character";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Flame,
  Gem,
  Plus,
  Swords,
  Trophy,
} from "lucide-react";
import { Link } from "react-router";

function StreakWarning() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-[#e0453a]/35 bg-[#e0453a]/10 px-3.5 py-2.5">
      <Flame className="size-4 shrink-0 text-[#e0453a]" aria-hidden="true" />
      <p className="text-xs leading-relaxed text-foreground/90">
        <span className="font-semibold text-[#f0705f]">Warning:</span> complete
        a quest today or your streak resets to zero at midnight UTC.
      </p>
    </div>
  );
}

function DashboardContent() {
  const { character } = useCharacter();
  const questsResult = useQuery(api.quests.listQuests, {});
  const activity = useQuery(api.activity.getActivity, { days: 7 });
  const quests: QuestCardData[] = questsResult?.quests ?? [];

  const progress = character ? levelProgress(character.xp) : null;

  const clearedCount = quests.filter((q) => q.completedToday).length;
  const remaining = quests.length - clearedCount;
  const dailyProgress =
    quests.length > 0 ? (clearedCount / quests.length) * 100 : 0;

  if (!character || !progress) return null;

  return (
    <div className="space-y-4">
      {/* Daily directive */}
      <section className="panel panel-glow relative overflow-hidden rounded-xl p-5">
        <div
          aria-hidden="true"
          className="aura-gold pointer-events-none absolute -top-20 -right-20 size-56"
        />
        <div className="relative">
          <div className="flex items-center justify-between gap-2">
            <p className="font-display text-[11px] tracking-[0.28em] text-[#d4af37] uppercase">
              Daily Quest — {dayKey()}
            </p>
            <RankBadge rank={character.rank} />
          </div>
          <h1 className="font-display mt-1.5 text-xl font-bold tracking-[0.06em] text-foreground">
            Welcome back, {character.name}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {remaining === 0
              ? "All quests cleared. Impressive."
              : `${remaining} quest${remaining === 1 ? "" : "s"} remain today.`}
          </p>
        </div>
      </section>

      {clearedCount === 0 && <StreakWarning />}

      {/* Profile card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="panel rounded-xl p-5"
      >
        <div className="flex items-center gap-4">
          <AvatarGlyph avatarId={character.avatarId} size="lg" />
          <div className="min-w-0 flex-1">
            <h2 className="font-display truncate text-lg font-bold tracking-[0.08em] text-foreground">
              {character.name}
            </h2>
            <div className="mt-1 flex items-center gap-2 text-sm capitalize text-muted-foreground">
              <ClassGlyph classId={character.classId} />
              <span className="truncate">
                {character.classId.replace(/-/g, " ")}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-5">
          <div className="flex items-baseline justify-between">
            <p className="font-display text-sm font-bold tracking-[0.14em] text-[#e8c95c]">
              LEVEL {progress.level}
            </p>
            <p className="text-xs tabular-nums text-muted-foreground">
              {formatNumber(progress.xpIntoLevel)} /{" "}
              {formatNumber(progress.xpForNextLevel)} XP
            </p>
          </div>
          <XpBar percent={progress.percent} className="mt-2" />
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            {progress.xpForNextLevel - progress.xpIntoLevel > 0
              ? `${formatNumber(progress.xpForNextLevel - progress.xpIntoLevel)} XP to level ${progress.level + 1}`
              : "Breakthrough imminent"}
          </p>
        </div>
      </motion.section>

      {/* Statistics */}
      <section aria-label="Statistics" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <StatTile
          icon={<CalendarDays className="size-4" />}
          value={formatNumber(character.totalQuests)}
          label="Quests"
        />
        <StatTile
          icon={<Gem className="size-4" />}
          value={formatNumber(character.totalXp)}
          label="Total XP"
        />
        <StatTile
          icon={<Flame className="size-4" />}
          value={formatNumber(character.streak)}
          label="Streak"
        />
        <StatTile
          icon={<Trophy className="size-4" />}
          value={formatNumber(character.longestStreak)}
          label="Best Streak"
        />
      </section>

      {/* Weekly XP chart */}
      {activity && (
        <WeeklyChart
          days={activity.days}
          xp7d={activity.summary.xp7d}
          quests7d={activity.summary.quests7d}
          activeDays28={activity.summary.activeDays28}
        />
      )}

      {/* Quick actions */}
      <nav aria-label="Quick actions" className="grid grid-cols-3 gap-3">
        {[
          { to: "/quests", label: "View Quests", icon: Swords },
          { to: "/quests?new=1", label: "Create Quest", icon: Plus },
          { to: "/achievements", label: "Honors", icon: Trophy },
        ].map((action) => (
          <Link
            key={action.label}
            to={action.to}
            className="panel flex flex-col items-center gap-2 rounded-lg px-3 py-4 text-center transition-colors outline-none hover:border-[#d4af37]/40 focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <action.icon className="size-5 text-[#e8c95c]" aria-hidden="true" />
            <span className="text-xs font-medium text-foreground">{action.label}</span>
          </Link>
        ))}
      </nav>

      {/* Today's quests */}
      <section aria-label="Today's quests" className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-bold tracking-[0.14em] text-foreground uppercase">
            Today's Trials
          </h2>
          <span className="text-xs text-muted-foreground">
            {clearedCount}/{quests.length} cleared
          </span>
        </div>

        {quests.length === 0 ? (
          <p className="panel rounded-lg p-4 text-center text-sm text-muted-foreground">
            No quests yet. Create one to begin.
          </p>
        ) : (
          <>
            <XpBar percent={dailyProgress} className="h-1.5" />
            {quests.map((quest) => (
              <QuestCard key={quest._id} quest={quest} />
            ))}
          </>
        )}
      </section>
    </div>
  );
}

export default function Dashboard() {
  return (
    <CharacterGate>
      <AppShell>
        <GameFeedbackProvider>
          <DashboardContent />
        </GameFeedbackProvider>
      </AppShell>
    </CharacterGate>
  );
}
