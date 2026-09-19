import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import {
  ACHIEVEMENTS,
  DIFFICULTIES,
  dayKey,
  levelFromTotalXp,
  rankFromLevel,
  xpMultiplier,
  yesterdayKey,
} from "../lib/game-core";
import { mutation, query } from "./_generated/server";
import { difficultyValidator } from "./schema";

/** All of the user's quests plus whether each was already completed today. */
export const listQuests = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return { quests: [], characterClass: null };

    const character = await ctx.db
      .query("characters")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    const quests = await ctx.db
      .query("quests")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    quests.sort((a, b) => b.createdAt - a.createdAt);

    const today = dayKey();
    const completionsToday = await ctx.db
      .query("questCompletions")
      .withIndex("by_user_day", (q) => q.eq("userId", userId).eq("day", today))
      .collect();
    const completedQuestIds = new Set(completionsToday.map((c) => c.questId));

    return {
      characterClass: character?.classId ?? null,
      quests: quests.map((quest) => {
        const base = DIFFICULTIES[quest.difficulty].xp;
        const multiplier = character
          ? xpMultiplier(character.classId, {
              isSystem: quest.isSystem,
              difficulty: quest.difficulty,
              streak: character.streak,
            })
          : 1;
        return {
          _id: quest._id,
          title: quest.title,
          description: quest.description,
          difficulty: quest.difficulty,
          isSystem: quest.isSystem,
          xpValue: Math.max(1, Math.round(base * multiplier)),
          completedToday: completedQuestIds.has(quest._id),
        };
      }),
    };
  },
});

export const createQuest = mutation({
  args: {
    title: v.string(),
    description: v.string(),
    difficulty: difficultyValidator,
  },
  handler: async (ctx, { title, description, difficulty }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("You must be signed in.");

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 2 || trimmedTitle.length > 80) {
      throw new Error("Quest title must be between 2 and 80 characters.");
    }
    const trimmedDescription = description.trim();
    if (trimmedDescription.length > 300) {
      throw new Error("Quest description must be 300 characters or fewer.");
    }

    const questId = await ctx.db.insert("quests", {
      userId,
      title: trimmedTitle,
      description: trimmedDescription,
      difficulty,
      isSystem: false,
      createdAt: Date.now(),
    });
    return questId;
  },
});

export const updateQuest = mutation({
  args: {
    questId: v.id("quests"),
    title: v.string(),
    description: v.string(),
    difficulty: difficultyValidator,
  },
  handler: async (ctx, { questId, title, description, difficulty }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("You must be signed in.");

    const quest = await ctx.db.get(questId);
    if (!quest || quest.userId !== userId) throw new Error("Quest not found.");
    if (quest.isSystem) throw new Error("System quests cannot be edited.");

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 2 || trimmedTitle.length > 80) {
      throw new Error("Quest title must be between 2 and 80 characters.");
    }
    const trimmedDescription = description.trim();
    if (trimmedDescription.length > 300) {
      throw new Error("Quest description must be 300 characters or fewer.");
    }

    await ctx.db.patch(questId, {
      title: trimmedTitle,
      description: trimmedDescription,
      difficulty,
    });
  },
});

export const deleteQuest = mutation({
  args: { questId: v.id("quests") },
  handler: async (ctx, { questId }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("You must be signed in.");

    const quest = await ctx.db.get(questId);
    if (!quest || quest.userId !== userId) throw new Error("Quest not found.");

    await ctx.db.delete(questId);
  },
});

export interface CompleteQuestResult {
  questTitle: string;
  xpGain: number;
  oldLevel: number;
  newLevel: number;
  leveledUp: boolean;
  rankChanged: boolean;
  newRank: string;
  streak: number;
  unlockedAchievements: {
    id: string;
    name: string;
    description: string;
  }[];
}

/**
 * Complete a quest for today. Awards XP (with class multipliers), updates
 * level/rank/streak stats, and unlocks any achievements earned.
 */
export const completeQuest = mutation({
  args: { questId: v.id("quests") },
  handler: async (ctx, { questId }): Promise<CompleteQuestResult> => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("You must be signed in.");

    const quest = await ctx.db.get(questId);
    if (!quest || quest.userId !== userId) throw new Error("Quest not found.");

    const character = await ctx.db
      .query("characters")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (!character) throw new Error("Create your character first.");

    const today = dayKey();

    // Rule: a quest can only be completed once per day.
    const alreadyDone = await ctx.db
      .query("questCompletions")
      .withIndex("by_quest_day", (q) => q.eq("questId", questId).eq("day", today))
      .first();
    if (alreadyDone) throw new Error("This quest was already completed today.");

    // --- XP award ---------------------------------------------------------
    const base = DIFFICULTIES[quest.difficulty].xp;
    const multiplier = xpMultiplier(character.classId, {
      isSystem: quest.isSystem,
      difficulty: quest.difficulty,
      streak: character.streak,
    });
    const xpGain = Math.max(1, Math.round(base * multiplier));

    await ctx.db.insert("questCompletions", {
      userId,
      questId,
      day: today,
      xpAwarded: xpGain,
      completedAt: Date.now(),
    });

    // --- Stats, level, rank, streak ----------------------------------------
    const newTotalXp = character.totalXp + xpGain;
    const newLevel = levelFromTotalXp(newTotalXp);
    const newRank = rankFromLevel(newLevel);

    let streak = character.streak;
    if (character.lastCompletionDay === today) {
      // Already counted today; streak unchanged.
    } else if (character.lastCompletionDay === yesterdayKey()) {
      streak += 1;
    } else {
      streak = 1;
    }
    const longestStreak = Math.max(character.longestStreak, streak);

    await ctx.db.patch(character._id, {
      xp: newTotalXp,
      totalXp: newTotalXp,
      level: newLevel,
      rank: newRank,
      totalQuests: character.totalQuests + 1,
      streak,
      longestStreak,
      lastCompletionDay: today,
      updatedAt: Date.now(),
    });

    // --- Achievements -------------------------------------------------------
    const owned = await ctx.db
      .query("achievements")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    const ownedIds = new Set(owned.map((a) => a.achievementId));

    const stats = {
      totalQuests: character.totalQuests + 1,
      level: newLevel,
      streak,
      totalXp: newTotalXp,
    };

    const unlocked: CompleteQuestResult["unlockedAchievements"] = [];
    for (const def of ACHIEVEMENTS) {
      if (ownedIds.has(def.id)) continue;
      if (achievementUnlocked(def.id, stats)) {
        await ctx.db.insert("achievements", {
          userId,
          achievementId: def.id,
          unlockedAt: Date.now(),
        });
        unlocked.push({ id: def.id, name: def.name, description: def.description });
      }
    }

    return {
      questTitle: quest.title,
      xpGain,
      oldLevel: character.level,
      newLevel,
      leveledUp: newLevel > character.level,
      rankChanged: newRank !== character.rank,
      newRank,
      streak,
      unlockedAchievements: unlocked,
    };
  },
});

function achievementUnlocked(
  id: string,
  stats: { totalQuests: number; level: number; streak: number; totalXp: number },
): boolean {
  switch (id) {
    case "first-quest":
      return stats.totalQuests >= 1;
    case "first-level-up":
      return stats.level >= 2;
    case "quest-apprentice":
      return stats.totalQuests >= 10;
    case "quest-master":
      return stats.totalQuests >= 50;
    case "streak-3":
      return stats.streak >= 3;
    case "streak-7":
      return stats.streak >= 7;
    case "streak-30":
      return stats.streak >= 30;
    case "xp-collector":
      return stats.totalXp >= 1000;
    default:
      return false;
  }
}
