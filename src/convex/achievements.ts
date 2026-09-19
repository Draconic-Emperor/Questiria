import { getAuthUserId } from "@convex-dev/auth/server";
import { ACHIEVEMENTS } from "../lib/game-core";
import { query } from "./_generated/server";

/** All achievements with locked/unlocked state for the signed-in user. */
export const listMyAchievements = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return ACHIEVEMENTS.map((def) => ({
        ...def,
        unlocked: false,
        unlockedAt: null,
      }));
    }

    const rows = await ctx.db
      .query("achievements")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    const unlockedAtById = new Map(
      rows.map((row) => [row.achievementId, row.unlockedAt]),
    );

    return ACHIEVEMENTS.map((def) => {
      const unlockedAt = unlockedAtById.get(def.id);
      return {
        ...def,
        unlocked: unlockedAt !== undefined,
        unlockedAt: unlockedAt ?? null,
      };
    });
  },
});
