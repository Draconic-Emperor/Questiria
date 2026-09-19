import {
  AvatarGlyph,
  ClassGlyph,
  RankBadge,
  StatTile,
  XpBar,
} from "@/components/ascension";
import { ActivityGrid, StreakPanel } from "@/components/ActivityGrid";
import { AppShell } from "@/components/AppShell";
import { CharacterGate } from "@/components/CharacterGate";
import { EditHunterDialog } from "@/components/EditHunterDialog";
import { useAuth } from "@/hooks/use-auth";
import { useCharacter } from "@/hooks/use-character";
import { api } from "@/convex/_generated/api";
import {
  RANKS,
  formatNumber,
  getClass,
  levelProgress,
} from "@/lib/game-core";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  CalendarDays,
  Crown,
  Flame,
  Gem,
  Pencil,
  Shield,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

const DIFFICULTY_COLORS = {
  easy: "text-emerald-300",
  medium: "text-[#e8c95c]",
  hard: "text-[#f0705f]",
} as const;

function RecentDeeds() {
  const activity = useQuery(api.activity.getActivity, { days: 7 });
  const deeds = activity?.recent ?? [];

  return (
    <section aria-label="Recent deeds" className="panel rounded-xl p-5">
      <div className="flex items-center gap-2">
        <Swords className="size-4 text-[#d4af37]" aria-hidden="true" />
        <h2 className="font-display text-sm font-bold tracking-[0.14em] text-foreground uppercase">
          Recent Deeds
        </h2>
      </div>

      {deeds.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">
          No deeds recorded yet. Clear a quest to begin your legend.
        </p>
      ) : (
        <ul className="mt-3 divide-y divide-border/60">
          {deeds.map((deed) => (
            <li
              key={`${deed.questId}-${deed.completedAt}`}
              className="flex items-center justify-between gap-3 py-2.5"
            >
              <div className="min-w-0">
                <p className="truncate text-sm text-foreground">
                  {deed.questTitle}
                </p>
                <p className="text-[11px] text-muted-foreground">
                  <span className={DIFFICULTY_COLORS[deed.difficulty]}>
                    {deed.difficulty}
                  </span>{" "}
                  ·{" "}
                  {new Date(deed.completedAt).toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
              </div>
              <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-[#e8c95c]">
                <Zap className="size-3" aria-hidden="true" />
                +{deed.xpAwarded}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function ProfileContent() {
  const { user, signOut } = useAuth();
  const { character } = useCharacter();
  const activity = useQuery(api.activity.getActivity, { days: 7 });
  const navigate = useNavigate();
  const [editOpen, setEditOpen] = useState(false);

  if (!character) return null;

  const cls = getClass(character.classId);
  const progress = levelProgress(character.xp);
  const rankIndex = RANKS.findIndex((r) => r.name === character.rank);

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate("/");
    } catch (error) {
      console.error("Sign out error:", error);
    }
  };

  return (
    <div className="space-y-4">
      {/* Identity card */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="panel panel-glow relative overflow-hidden rounded-xl p-5"
      >
        <div
          aria-hidden="true"
          className="aura-gold pointer-events-none absolute -top-16 -right-16 size-48"
        />
        <div className="relative flex items-start gap-4">
          <AvatarGlyph avatarId={character.avatarId} size="xl" />
          <div className="min-w-0 flex-1">
            <h1 className="font-display truncate text-2xl font-bold tracking-[0.06em] text-foreground">
              {character.name}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-md border border-white/10 px-2 py-1 text-xs font-medium capitalize text-foreground/90"
                style={{
                  background: `linear-gradient(135deg, ${cls.gradient[0]}22, ${cls.gradient[1]}22)`,
                }}
              >
                <ClassGlyph classId={cls.id} iconClassName="size-3.5" />
                {cls.name}
              </span>
              <RankBadge rank={character.rank} />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Awakened{" "}
              {new Date(character.createdAt).toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric",
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setEditOpen(true)}
            className="flex size-9 shrink-0 items-center justify-center rounded-md border border-border text-muted-foreground transition-colors hover:border-[#d4af37]/50 hover:text-[#e8c95c] outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            aria-label="Edit hunter"
          >
            <Pencil className="size-4" />
          </button>
        </div>

        <div className="relative mt-5">
          <div className="flex items-baseline justify-between">
            <p className="font-display text-sm font-bold tracking-[0.14em] text-[#e8c95c]">
              LEVEL {progress.level}
            </p>
            <p className="text-xs tabular-nums text-muted-foreground">
              {formatNumber(character.totalXp)} total XP
            </p>
          </div>
          <XpBar percent={progress.percent} className="mt-2" />
          <p className="mt-1.5 text-[11px] text-muted-foreground">
            {formatNumber(progress.xpForNextLevel - progress.xpIntoLevel)} XP to
            level {progress.level + 1}
          </p>
        </div>
      </motion.section>

      {/* Statistics */}
      <section
        aria-label="Statistics"
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
      >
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

      {/* Streak + activity */}
      <div className="grid gap-4 md:grid-cols-2">
        <StreakPanel
          streak={character.streak}
          longestStreak={character.longestStreak}
        />
        {activity && <ActivityGrid grid={activity.grid} />}
      </div>

      {/* Rank ladder */}
      <section aria-label="Rank ladder" className="panel rounded-xl p-5">
        <h2 className="font-display text-sm font-bold tracking-[0.14em] text-foreground uppercase">
          Rank Ladder
        </h2>
        <div className="mt-4 space-y-2">
          {RANKS.map((r, i) => {
            const reached = rankIndex >= i && rankIndex !== -1;
            const current = rankIndex === i;
            return (
              <div
                key={r.name}
                className={`flex items-center justify-between rounded-lg border px-3.5 py-2.5 ${
                  current
                    ? "border-[#d4af37]/60 bg-[#d4af37]/10"
                    : reached
                      ? "border-border bg-secondary/40"
                      : "border-border/50 opacity-50"
                }`}
              >
                <span
                  className={`inline-flex items-center gap-2 font-display text-xs font-bold tracking-[0.16em] uppercase ${
                    current
                      ? "text-[#e8c95c]"
                      : reached
                        ? "text-foreground/80"
                        : "text-muted-foreground"
                  }`}
                >
                  {current ? (
                    <Crown className="size-4 text-[#d4af37]" aria-hidden="true" />
                  ) : reached ? (
                    <Shield className="size-4 text-muted-foreground" aria-hidden="true" />
                  ) : (
                    <span
                      className="size-4 rounded-full border border-muted-foreground/40"
                      aria-hidden="true"
                    />
                  )}
                  {r.name}
                </span>
                <span className="text-xs text-muted-foreground">
                  Lv. {r.minLevel}+
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Class details */}
      <section aria-label="Class details" className="panel rounded-xl p-5">
        <h2 className="font-display text-sm font-bold tracking-[0.14em] text-foreground uppercase">
          {cls.name} Path
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {cls.description}
        </p>
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-border bg-secondary/40 px-3 py-2.5">
          <Sparkles
            className="size-4 shrink-0"
            style={{ color: cls.accent }}
            aria-hidden="true"
          />
          <span className="text-xs font-medium text-foreground">{cls.perk}</span>
        </div>
      </section>

      <RecentDeeds />

      {/* Account */}
      <section aria-label="Account" className="panel rounded-xl p-5">
        <h2 className="font-display text-sm font-bold tracking-[0.14em] text-foreground uppercase">
          Account
        </h2>
        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-sm text-foreground">
              {user?.email ?? "Guest hunter"}
            </p>
            <p className="text-xs text-muted-foreground">
              {user?.email ? "Registered account" : "Guest session"}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex shrink-0 items-center gap-2 rounded-md border border-border px-3 py-2 text-xs font-medium text-muted-foreground transition-colors outline-none hover:border-destructive/50 hover:text-destructive focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            Sign out
          </button>
        </div>
      </section>

      <EditHunterDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        character={{
          name: character.name,
          avatarId: character.avatarId,
          classId: character.classId,
        }}
      />
    </div>
  );
}

export default function Profile() {
  return (
    <CharacterGate>
      <AppShell>
        <ProfileContent />
      </AppShell>
    </CharacterGate>
  );
}
