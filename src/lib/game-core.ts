// Shared game rules for ASCENSION.
// Imported by both the Convex backend and the React client, so this file must
// stay free of server-only and React imports.

export type Difficulty = "easy" | "medium" | "hard";

export type ClassId =
  | "hunter"
  | "shadow-monarch"
  | "murim-warrior"
  | "mage"
  | "cyber-knight"
  | "titan";

// ---------------------------------------------------------------------------
// Difficulties
// ---------------------------------------------------------------------------

export const DIFFICULTIES: Record<
  Difficulty,
  { label: string; xp: number; description: string }
> = {
  easy: { label: "Easy", xp: 10, description: "A small step forward." },
  medium: { label: "Medium", xp: 25, description: "A real challenge." },
  hard: { label: "Hard", xp: 50, description: "A trial of will." },
};

export const DIFFICULTY_ORDER: Difficulty[] = ["easy", "medium", "hard"];

// ---------------------------------------------------------------------------
// Classes
// ---------------------------------------------------------------------------

export interface ClassDef {
  id: ClassId;
  name: string;
  title: string;
  description: string;
  perk: string;
  icon: "swords" | "moon" | "mountain" | "sparkles" | "cpu" | "shield";
  accent: string;
  gradient: [string, string];
}

export const CLASSES: ClassDef[] = [
  {
    id: "hunter",
    name: "Hunter",
    title: "The Balanced Path",
    description: "Balanced progression across body, mind and discipline.",
    perk: "+5% XP on all quests",
    icon: "swords",
    accent: "#d4af37",
    gradient: ["#8a6d1f", "#d4af37"],
  },
  {
    id: "shadow-monarch",
    name: "Shadow Monarch",
    title: "The High XP Specialization",
    description: "Command the shadows — every deed feeds the army.",
    perk: "+25% XP on all quests",
    icon: "moon",
    accent: "#8b5cf6",
    gradient: ["#4c1d95", "#8b5cf6"],
  },
  {
    id: "murim-warrior",
    name: "Murim Warrior",
    title: "The Strength Focus",
    description: "Forge the body through hardship. Hard trials hit hardest.",
    perk: "+50% XP on Hard quests",
    icon: "mountain",
    accent: "#e0453a",
    gradient: ["#7f1d1d", "#e0453a"],
  },
  {
    id: "mage",
    name: "Mage",
    title: "The Knowledge Focus",
    description: "Mana is knowledge. The System's daily trials pay more.",
    perk: "+20% XP on System quests",
    icon: "sparkles",
    accent: "#38bdf8",
    gradient: ["#0c4a6e", "#38bdf8"],
  },
  {
    id: "cyber-knight",
    name: "Cyber Knight",
    title: "The Technology Focus",
    description: "Upgrade yourself like hardware. Custom quests pay more.",
    perk: "+20% XP on Custom quests",
    icon: "cpu",
    accent: "#22d3ee",
    gradient: ["#155e75", "#22d3ee"],
  },
  {
    id: "titan",
    name: "Titan",
    title: "The Endurance Focus",
    description: "Momentum is power. Long streaks amplify everything.",
    perk: "Up to +20% XP from streaks",
    icon: "shield",
    accent: "#34d399",
    gradient: ["#064e3b", "#34d399"],
  },
];

export function getClass(id: string): ClassDef {
  return CLASSES.find((c) => c.id === id) ?? CLASSES[0];
}

// ---------------------------------------------------------------------------
// Avatars
// ---------------------------------------------------------------------------

export type AvatarIcon =
  | "flame"
  | "swords"
  | "eye"
  | "zap"
  | "shield"
  | "crown"
  | "skull"
  | "sparkles";

export interface AvatarDef {
  id: string;
  name: string;
  icon: AvatarIcon;
  gradient: [string, string];
}

export const AVATARS: AvatarDef[] = [
  { id: "ember", name: "Ember", icon: "flame", gradient: ["#7f1d1d", "#f59e0b"] },
  { id: "blade", name: "Blade", icon: "swords", gradient: ["#3f3f46", "#d4af37"] },
  { id: "observer", name: "Observer", icon: "eye", gradient: ["#312e81", "#8b5cf6"] },
  { id: "storm", name: "Storm", icon: "zap", gradient: ["#0c4a6e", "#38bdf8"] },
  { id: "bulwark", name: "Bulwark", icon: "shield", gradient: ["#14532d", "#34d399"] },
  { id: "sovereign", name: "Sovereign", icon: "crown", gradient: ["#713f12", "#facc15"] },
  { id: "reaper", name: "Reaper", icon: "skull", gradient: ["#1c1917", "#e0453a"] },
  { id: "archmage", name: "Archmage", icon: "sparkles", gradient: ["#4c1d95", "#c084fc"] },
];

export function getAvatar(id: string): AvatarDef {
  return AVATARS.find((a) => a.id === id) ?? AVATARS[0];
}

// ---------------------------------------------------------------------------
// Levels & XP
// ---------------------------------------------------------------------------

/** Cumulative XP required to *reach* the given level. */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  // 0, 100, 250, 450, 700, ... (gap grows by 50 each level)
  return 25 * (level - 1) * (level + 2);
}

export function levelFromTotalXp(totalXp: number): number {
  let level = 1;
  while (xpForLevel(level + 1) <= totalXp) level += 1;
  return level;
}

export function levelProgress(totalXp: number): {
  level: number;
  xpIntoLevel: number;
  xpForNextLevel: number;
  percent: number;
} {
  const level = levelFromTotalXp(totalXp);
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const xpIntoLevel = totalXp - base;
  const xpForNextLevel = next - base;
  const percent = xpForNextLevel > 0 ? (xpIntoLevel / xpForNextLevel) * 100 : 100;
  return { level, xpIntoLevel, xpForNextLevel, percent: Math.min(100, Math.max(0, percent)) };
}

// ---------------------------------------------------------------------------
// Ranks
// ---------------------------------------------------------------------------

export const RANKS = [
  { name: "Novice", minLevel: 1 },
  { name: "Adept", minLevel: 11 },
  { name: "Elite", minLevel: 21 },
  { name: "Master", minLevel: 31 },
  { name: "Legend", minLevel: 51 },
] as const;

export type RankName = (typeof RANKS)[number]["name"];

export function rankFromLevel(level: number): RankName {
  let rank: RankName = "Novice";
  for (const r of RANKS) {
    if (level >= r.minLevel) rank = r.name;
  }
  return rank;
}

// ---------------------------------------------------------------------------
// Days & streaks
// ---------------------------------------------------------------------------

/** UTC day key like "2026-09-19". */
export function dayKey(offsetDays = 0): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDays);
  return d.toISOString().slice(0, 10);
}

export function yesterdayKey(): string {
  return dayKey(-1);
}

// ---------------------------------------------------------------------------
// Class XP multipliers
// ---------------------------------------------------------------------------

export interface XpContext {
  isSystem: boolean;
  difficulty: Difficulty;
  streak: number;
}

export function xpMultiplier(classId: string, ctx: XpContext): number {
  switch (classId) {
    case "hunter":
      return 1.05;
    case "shadow-monarch":
      return 1.25;
    case "murim-warrior":
      return ctx.difficulty === "hard" ? 1.5 : 1;
    case "mage":
      return ctx.isSystem ? 1.2 : 1;
    case "cyber-knight":
      return ctx.isSystem ? 1 : 1.2;
    case "titan":
      return ctx.streak >= 7 ? 1.2 : ctx.streak >= 3 ? 1.1 : 1;
    default:
      return 1;
  }
}

// ---------------------------------------------------------------------------
// System (default daily) quests
// ---------------------------------------------------------------------------

export interface SystemQuestDef {
  key: string;
  title: string;
  description: string;
  difficulty: Difficulty;
}

export const SYSTEM_QUESTS: SystemQuestDef[] = [
  { key: "drink-water", title: "Drink Water", description: "Stay hydrated throughout the day.", difficulty: "easy" },
  { key: "read-10-pages", title: "Read 10 Pages", description: "Feed your mind with knowledge.", difficulty: "easy" },
  { key: "study-30-minutes", title: "Study 30 Minutes", description: "Deliberate practice on a skill.", difficulty: "medium" },
  { key: "exercise-15-minutes", title: "Exercise 15 Minutes", description: "Train the body the System rewards.", difficulty: "medium" },
  { key: "clean-workspace", title: "Clean Workspace", description: "An ordered room, an ordered mind.", difficulty: "easy" },
  { key: "learn-something-new", title: "Learn Something New", description: "Acquire one new insight today.", difficulty: "hard" },
];

// ---------------------------------------------------------------------------
// Achievements
// ---------------------------------------------------------------------------

export type AchievementIcon =
  | "medal"
  | "trending-up"
  | "layers"
  | "crown"
  | "flame"
  | "calendar"
  | "trophy"
  | "gem";

export interface AchievementDef {
  id: string;
  name: string;
  description: string;
  icon: AchievementIcon;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first-quest", name: "First Quest", description: "Complete your first quest.", icon: "medal" },
  { id: "first-level-up", name: "First Level Up", description: "Reach level 2.", icon: "trending-up" },
  { id: "quest-apprentice", name: "Quest Apprentice", description: "Complete 10 quests.", icon: "layers" },
  { id: "quest-master", name: "Quest Master", description: "Complete 50 quests.", icon: "crown" },
  { id: "streak-3", name: "3 Day Streak", description: "Maintain a 3-day streak.", icon: "flame" },
  { id: "streak-7", name: "7 Day Streak", description: "Maintain a 7-day streak.", icon: "calendar" },
  { id: "streak-30", name: "30 Day Streak", description: "Maintain a 30-day streak.", icon: "trophy" },
  { id: "xp-collector", name: "XP Collector", description: "Earn 1,000 total XP.", icon: "gem" },
];

export function getAchievement(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}

export interface CharacterStats {
  totalQuests: number;
  level: number;
  streak: number;
  totalXp: number;
}

/** Progress toward an achievement, or null if it is not countable. */
export function achievementProgress(
  id: string,
  stats: CharacterStats,
): { current: number; goal: number } | null {
  switch (id) {
    case "first-quest":
      return { current: Math.min(stats.totalQuests, 1), goal: 1 };
    case "first-level-up":
      return { current: Math.min(stats.level, 2), goal: 2 };
    case "quest-apprentice":
      return { current: Math.min(stats.totalQuests, 10), goal: 10 };
    case "quest-master":
      return { current: Math.min(stats.totalQuests, 50), goal: 50 };
    case "streak-3":
      return { current: Math.min(stats.streak, 3), goal: 3 };
    case "streak-7":
      return { current: Math.min(stats.streak, 7), goal: 7 };
    case "streak-30":
      return { current: Math.min(stats.streak, 30), goal: 30 };
    case "xp-collector":
      return { current: Math.min(stats.totalXp, 1000), goal: 1000 };
    default:
      return null;
  }
}

export function formatNumber(n: number): string {
  return n.toLocaleString("en-US");
}
