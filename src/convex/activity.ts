import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { dayKey } from "../lib/game-core";
import { query } from "./_generated/server";
import type { Difficulty } from "../lib/game-core";

export interface RecentDeed {
  questId: string;
  questTitle: string;
  difficulty: Difficulty;
  xpAwarded: number;
  completedAt: number;
}

export interface ActivityResponse {
  /** One entry per day, oldest → newest, ending today. */
  days: {
    day: string;
    label: string; // short weekday, e.g. "Mon"
    xp: number;
    quests: number;
  }[];
  recent: RecentDeed[];
  /** The last 28 UTC day keys, oldest → newest, ending today. */
  grid: { day: string; xp: number; quests: number }[];
  summary: {
    xp7d: number;
    quests7d: number;
    activeDays28: number;
    avgXpPerDay: number;
  };
}

/**
 * Activity feed for the signed-in user: a 7-day XP series, a 28-day activity
 * grid, and recent completions with quest titles and difficulties.
 */
export const getActivity = query({
  args: { days: v.optional(v.number()) },
  handler: async (ctx, { days = 7 }): Promise<ActivityResponse> => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return {
        days: [],
        recent: [],
        grid: [],
        summary: { xp7d: 0, quests7d: 0, activeDays28: 0, avgXpPerDay: 0 },
      };
    }

    const completions = await ctx.db
      .query("questCompletions")
      .withIndex("by_user_day", (q) => q.eq("userId", userId))
      .collect();

    // Quest metadata for the recent feed.
    const questIds = [...new Set(completions.map((c) => c.questId))];
    const questDocs = new Map<string, { title: string; difficulty: Difficulty }>();
    for (const questId of questIds) {
      const quest = await ctx.db.get(questId);
      if (quest) {
        questDocs.set(quest._id, {
          title: quest.title,
          difficulty: quest.difficulty,
        });
      }
    }

    const byDay = new Map<string, { xp: number; quests: number }>();
    let xp7d = 0;
    let quests7d = 0;
    const windowStart = dayKey(-(days - 1));
    const cutoff = Date.now() - 14 * 24 * 60 * 60 * 1000;
    const recent: RecentDeed[] = [];

    for (const c of completions) {
      const entry = byDay.get(c.day) ?? { xp: 0, quests: 0 };
      entry.xp += c.xpAwarded;
      entry.quests += 1;
      byDay.set(c.day, entry);

      if (c.day >= windowStart) {
        xp7d += c.xpAwarded;
        quests7d += 1;
      }
      if (c.completedAt >= cutoff) {
        const doc = questDocs.get(c.questId);
        recent.push({
          questId: c.questId,
          questTitle: doc?.title ?? "Quest",
          difficulty: doc?.difficulty ?? "easy",
          xpAwarded: c.xpAwarded,
          completedAt: c.completedAt,
        });
      }
    }

    recent.sort((a, b) => b.completedAt - a.completedAt);

    // XP series ending today.
    const series = [];
    for (let i = days - 1; i >= 0; i--) {
      const day = dayKey(-i);
      const entry = byDay.get(day) ?? { xp: 0, quests: 0 };
      const label = new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
        weekday: "short",
        timeZone: "UTC",
      });
      series.push({ day, label, ...entry });
    }

    // 28-day grid.
    const grid = [];
    let activeDays28 = 0;
    for (let i = 27; i >= 0; i--) {
      const day = dayKey(-i);
      const entry = byDay.get(day) ?? { xp: 0, quests: 0 };
      if (entry.quests > 0) activeDays28 += 1;
      grid.push({ day, ...entry });
    }

    return {
      days: series,
      recent: recent.slice(0, 12),
      grid,
      summary: {
        xp7d,
        quests7d,
        activeDays28,
        avgXpPerDay: Math.round(xp7d / days),
      },
    };
  },
});
