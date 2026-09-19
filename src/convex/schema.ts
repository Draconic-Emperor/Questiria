import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

export const difficultyValidator = v.union(
  v.literal("easy"),
  v.literal("medium"),
  v.literal("hard"),
);
export type Difficulty = Infer<typeof difficultyValidator>;

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables, // do not remove or modify

    // the users table is the default users table that is brought in by the authTables
    users: defineTable({
      name: v.optional(v.string()), // name of the user. do not remove
      image: v.optional(v.string()), // image of the user. do not remove
      email: v.optional(v.string()), // email of the user. do not remove
      emailVerificationTime: v.optional(v.number()), // email verification time. do not remove
      isAnonymous: v.optional(v.boolean()), // is the user anonymous. do not remove

      role: v.optional(roleValidator), // role of the user. do not remove
    }).index("email", ["email"]), // index for the email. do not remove or modify

    // ------------------------------------------------------------------
    // ASCENSION game tables
    // ------------------------------------------------------------------

    characters: defineTable({
      userId: v.id("users"),
      name: v.string(),
      classId: v.string(),
      avatarId: v.string(),
      level: v.number(),
      xp: v.number(), // total accumulated XP
      rank: v.string(),
      streak: v.number(),
      longestStreak: v.number(),
      totalQuests: v.number(),
      totalXp: v.number(),
      lastCompletionDay: v.optional(v.string()), // UTC day key "YYYY-MM-DD"
      createdAt: v.number(),
      updatedAt: v.number(),
    }).index("by_user", ["userId"]),

    quests: defineTable({
      userId: v.id("users"),
      title: v.string(),
      description: v.string(),
      difficulty: difficultyValidator,
      isSystem: v.boolean(),
      systemKey: v.optional(v.string()),
      createdAt: v.number(),
    }).index("by_user", ["userId"]),

    questCompletions: defineTable({
      userId: v.id("users"),
      questId: v.id("quests"),
      day: v.string(), // UTC day key "YYYY-MM-DD"
      xpAwarded: v.number(),
      completedAt: v.number(),
    })
      .index("by_user_day", ["userId", "day"])
      .index("by_quest_day", ["questId", "day"]),

    achievements: defineTable({
      userId: v.id("users"),
      achievementId: v.string(),
      unlockedAt: v.number(),
    }).index("by_user", ["userId"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;
