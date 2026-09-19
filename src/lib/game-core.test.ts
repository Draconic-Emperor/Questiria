import { describe, expect, test } from "bun:test";
import {
  ACHIEVEMENTS,
  AVATARS,
  CLASSES,
  DIFFICULTIES,
  DIFFICULTY_ORDER,
  SYSTEM_QUESTS,
  achievementProgress,
  dayKey,
  levelFromTotalXp,
  levelProgress,
  rankFromLevel,
  xpForLevel,
  xpMultiplier,
  yesterdayKey,
} from "./game-core";

// ---------------------------------------------------------------------------
// XP curve — must match the spec: L1=0, L2=100, L3=250, L4=450, L5=700
// ---------------------------------------------------------------------------

describe("xpForLevel", () => {
  test("matches the spec thresholds exactly", () => {
    expect(xpForLevel(1)).toBe(0);
    expect(xpForLevel(2)).toBe(100);
    expect(xpForLevel(3)).toBe(250);
    expect(xpForLevel(4)).toBe(450);
    expect(xpForLevel(5)).toBe(700);
  });

  test("continues progression logically (gaps grow by 50)", () => {
    expect(xpForLevel(6)).toBe(1000); // +300
    expect(xpForLevel(7)).toBe(1350); // +350
    expect(xpForLevel(8)).toBe(1750); // +400
  });

  test("is strictly increasing", () => {
    for (let level = 1; level <= 100; level++) {
      expect(xpForLevel(level + 1)).toBeGreaterThan(xpForLevel(level));
    }
  });

  test("clamps non-positive levels to 0", () => {
    expect(xpForLevel(0)).toBe(0);
    expect(xpForLevel(-5)).toBe(0);
  });
});

describe("levelFromTotalXp", () => {
  test("starts at level 1 with 0 XP", () => {
    expect(levelFromTotalXp(0)).toBe(1);
  });

  test("crosses thresholds at exactly the boundary XP", () => {
    expect(levelFromTotalXp(99)).toBe(1);
    expect(levelFromTotalXp(100)).toBe(2);
    expect(levelFromTotalXp(249)).toBe(2);
    expect(levelFromTotalXp(250)).toBe(3);
    expect(levelFromTotalXp(450)).toBe(4);
    expect(levelFromTotalXp(700)).toBe(5);
  });

  test("handles very large XP without hanging", () => {
    expect(levelFromTotalXp(1_000_000_000)).toBeGreaterThan(1000);
    expect(levelFromTotalXp(Number.MAX_SAFE_INTEGER)).toBeGreaterThan(100_000);
  });
});

describe("levelProgress", () => {
  test("reports progress within the current level", () => {
    const p = levelProgress(150); // level 2: 100→250 window
    expect(p.level).toBe(2);
    expect(p.xpIntoLevel).toBe(50);
    expect(p.xpForNextLevel).toBe(150);
    expect(p.percent).toBeCloseTo((50 / 150) * 100, 5);
  });

  test("percent is clamped to 0–100", () => {
    expect(levelProgress(0).percent).toBe(0);
    // Huge XP lands mid-level, so percent stays strictly inside the range.
    const p = levelProgress(1_000_000_000);
    expect(p.percent).toBeGreaterThan(0);
    expect(p.percent).toBeLessThanOrEqual(100);
  });
});

// ---------------------------------------------------------------------------
// Ranks
// ---------------------------------------------------------------------------

describe("rankFromLevel", () => {
  test("maps the spec bands", () => {
    expect(rankFromLevel(1)).toBe("Novice");
    expect(rankFromLevel(10)).toBe("Novice");
    expect(rankFromLevel(11)).toBe("Adept");
    expect(rankFromLevel(20)).toBe("Adept");
    expect(rankFromLevel(21)).toBe("Elite");
    expect(rankFromLevel(30)).toBe("Elite");
    expect(rankFromLevel(31)).toBe("Master");
    expect(rankFromLevel(50)).toBe("Master");
    expect(rankFromLevel(51)).toBe("Legend");
    expect(rankFromLevel(999)).toBe("Legend");
  });
});

// ---------------------------------------------------------------------------
// Class XP multipliers
// ---------------------------------------------------------------------------

describe("xpMultiplier", () => {
  const base = { isSystem: false, difficulty: "easy" as const, streak: 0 };

  test("Hunter: flat +5%", () => {
    expect(xpMultiplier("hunter", base)).toBe(1.05);
    expect(
      xpMultiplier("hunter", { ...base, difficulty: "hard", isSystem: true }),
    ).toBe(1.05);
  });

  test("Shadow Monarch: flat +25%", () => {
    expect(xpMultiplier("shadow-monarch", base)).toBe(1.25);
  });

  test("Murim Warrior: +50% only on hard", () => {
    expect(xpMultiplier("murim-warrior", base)).toBe(1);
    expect(xpMultiplier("murim-warrior", { ...base, difficulty: "hard" })).toBe(
      1.5,
    );
  });

  test("Mage: +20% only on system quests", () => {
    expect(xpMultiplier("mage", base)).toBe(1);
    expect(xpMultiplier("mage", { ...base, isSystem: true })).toBe(1.2);
  });

  test("Cyber Knight: +20% only on custom quests", () => {
    expect(xpMultiplier("cyber-knight", { ...base, isSystem: true })).toBe(1);
    expect(xpMultiplier("cyber-knight", base)).toBe(1.2);
  });

  test("Titan: streak-gated +10% / +20%", () => {
    expect(xpMultiplier("titan", { ...base, streak: 0 })).toBe(1);
    expect(xpMultiplier("titan", { ...base, streak: 2 })).toBe(1);
    expect(xpMultiplier("titan", { ...base, streak: 3 })).toBe(1.1);
    expect(xpMultiplier("titan", { ...base, streak: 6 })).toBe(1.1);
    expect(xpMultiplier("titan", { ...base, streak: 7 })).toBe(1.2);
    expect(xpMultiplier("titan", { ...base, streak: 30 })).toBe(1.2);
  });

  test("unknown class falls back to 1x", () => {
    expect(xpMultiplier("not-a-class", base)).toBe(1);
  });
});

// ---------------------------------------------------------------------------
// Day keys & streak windows
// ---------------------------------------------------------------------------

describe("dayKey / yesterdayKey", () => {
  test("returns UTC YYYY-MM-DD strings", () => {
    expect(dayKey()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(yesterdayKey()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });

  test("offset 0 is today, negative offsets go back in time", () => {
    const today = dayKey();
    const yesterday = dayKey(-1);
    expect(yesterdayKey()).toBe(yesterday);
    expect(new Date(`${yesterday}T00:00:00Z`).getTime()).toBeLessThan(
      new Date(`${today}T00:00:00Z`).getTime(),
    );
    expect(dayKey(-7)).not.toBe(today);
  });

  test("string comparison ordering works (used by streak logic)", () => {
    // The backend relies on lexicographic comparison of day keys.
    expect(dayKey(-2) < dayKey(-1)).toBe(true);
    expect(dayKey(-1) < dayKey(0)).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// Achievements
// ---------------------------------------------------------------------------

describe("achievementProgress", () => {
  const stats = {
    totalQuests: 10,
    level: 2,
    streak: 3,
    totalXp: 250,
  };

  test("computes progress for each starter achievement", () => {
    expect(achievementProgress("first-quest", stats)).toEqual({
      current: 1,
      goal: 1,
    });
    expect(achievementProgress("first-level-up", stats)).toEqual({
      current: 2,
      goal: 2,
    });
    expect(achievementProgress("quest-apprentice", stats)).toEqual({
      current: 10,
      goal: 10,
    });
    expect(achievementProgress("quest-master", stats)).toEqual({
      current: 10,
      goal: 50,
    });
    expect(achievementProgress("streak-3", stats)).toEqual({
      current: 3,
      goal: 3,
    });
    expect(achievementProgress("xp-collector", stats)).toEqual({
      current: 250,
      goal: 1000,
    });
  });

  test("unlocks exactly at the threshold, not before", () => {
    const atGoal = { totalQuests: 10, level: 2, streak: 3, totalXp: 1000 };
    const belowGoal = { totalQuests: 9, level: 2, streak: 3, totalXp: 999 };

    expect(achievementProgress("quest-apprentice", atGoal)!.current).toBe(10);
    expect(achievementProgress("quest-apprentice", belowGoal)!.current).toBe(9);

    expect(achievementProgress("xp-collector", atGoal)!.current).toBe(1000);
    expect(achievementProgress("xp-collector", belowGoal)!.current).toBe(999);
  });

  test("clamps current to the goal", () => {
    const beyond = { totalQuests: 75, level: 20, streak: 45, totalXp: 5000 };
    expect(achievementProgress("quest-master", beyond)).toEqual({
      current: 50,
      goal: 50,
    });
    expect(achievementProgress("streak-30", beyond)).toEqual({
      current: 30,
      goal: 30,
    });
  });

  test("unknown achievement returns null", () => {
    expect(achievementProgress("made-up", stats)).toBeNull();
  });

  test("every defined achievement has measurable progress", () => {
    for (const def of ACHIEVEMENTS) {
      expect(achievementProgress(def.id, stats)).not.toBeNull();
    }
  });
});

// ---------------------------------------------------------------------------
// Static data integrity (what character creation depends on)
// ---------------------------------------------------------------------------

describe("static game data", () => {
  test("six classes with unique ids and matching gradient colors", () => {
    expect(CLASSES).toHaveLength(6);
    const ids = CLASSES.map((c) => c.id);
    expect(new Set(ids).size).toBe(6);
    for (const c of CLASSES) {
      expect(c.gradient).toHaveLength(2);
      expect(c.perk.length).toBeGreaterThan(0);
    }
  });

  test("eight avatars with unique ids", () => {
    expect(AVATARS).toHaveLength(8);
    expect(new Set(AVATARS.map((a) => a.id)).size).toBe(8);
  });

  test("the six spec system quests exist with valid difficulties", () => {
    const titles = SYSTEM_QUESTS.map((q) => q.title);
    expect(titles).toEqual([
      "Drink Water",
      "Read 10 Pages",
      "Study 30 Minutes",
      "Exercise 15 Minutes",
      "Clean Workspace",
      "Learn Something New",
    ]);
    for (const q of SYSTEM_QUESTS) {
      expect(DIFFICULTY_ORDER).toContain(q.difficulty);
      expect(DIFFICULTIES[q.difficulty].xp).toBeGreaterThan(0);
    }
  });

  test("difficulty XP values match the spec (10/25/50)", () => {
    expect(DIFFICULTIES.easy.xp).toBe(10);
    expect(DIFFICULTIES.medium.xp).toBe(25);
    expect(DIFFICULTIES.hard.xp).toBe(50);
  });
});
