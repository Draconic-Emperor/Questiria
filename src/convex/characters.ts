import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { AVATARS, CLASSES, SYSTEM_QUESTS } from "../lib/game-core";
import { mutation, query } from "./_generated/server";

/** Returns the signed-in user's character, or null if they haven't created one yet. */
export const getMyCharacter = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;

    const character = await ctx.db
      .query("characters")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    return character ?? null;
  },
});

/**
 * Create the signed-in user's character (idempotent). Seeds the default
 * system quests on first creation.
 */
export const createCharacter = mutation({
  args: {
    name: v.string(),
    classId: v.string(),
    avatarId: v.string(),
  },
  handler: async (ctx, { name, classId, avatarId }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("You must be signed in.");

    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 24) {
      throw new Error("Character name must be between 2 and 24 characters.");
    }
    if (!CLASSES.some((c) => c.id === classId)) {
      throw new Error("Invalid class selection.");
    }
    if (!AVATARS.some((a) => a.id === avatarId)) {
      throw new Error("Invalid avatar selection.");
    }

    const existing = await ctx.db
      .query("characters")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (existing) return existing._id;

    const now = Date.now();
    const characterId = await ctx.db.insert("characters", {
      userId,
      name: trimmed,
      classId,
      avatarId,
      level: 1,
      xp: 0,
      rank: "Novice",
      streak: 0,
      longestStreak: 0,
      totalQuests: 0,
      totalXp: 0,
      createdAt: now,
      updatedAt: now,
    });

    // Seed the default daily system quests for this hunter.
    for (const quest of SYSTEM_QUESTS) {
      await ctx.db.insert("quests", {
        userId,
        title: quest.title,
        description: quest.description,
        difficulty: quest.difficulty,
        isSystem: true,
        systemKey: quest.key,
        createdAt: now,
      });
    }

    return characterId;
  },
});
