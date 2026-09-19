import { formatNumber } from "@/lib/game-core";
import { cn } from "@/lib/utils";
import { Flame } from "lucide-react";

interface GridDay {
  day: string;
  xp: number;
  quests: number;
}

function intensity(xp: number): string {
  if (xp <= 0) return "bg-secondary/70 border-transparent";
  if (xp < 30) return "bg-[#d4af37]/25 border-[#d4af37]/30";
  if (xp < 100) return "bg-[#d4af37]/55 border-[#d4af37]/50";
  return "bg-[#f5e08c] border-[#f5e08c]/60 shadow-[0_0_8px_-2px_rgba(212,175,55,0.8)]";
}

function dayLabel(day: string): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/**
 * GitHub-style 28-day activity grid, weeks as rows, oldest → newest.
 */
export function ActivityGrid({ grid }: { grid: GridDay[] }) {
  return (
    <section aria-label="28-day activity" className="panel rounded-xl p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-sm font-bold tracking-[0.14em] text-foreground uppercase">
            Training Log
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Last 28 days of activity
          </p>
        </div>
        <div className="flex items-center gap-1" aria-hidden="true">
          <span className="text-[10px] text-muted-foreground">Less</span>
          {["bg-secondary/70", "bg-[#d4af37]/25", "bg-[#d4af37]/55", "bg-[#f5e08c]"].map(
            (c) => (
              <span key={c} className={cn("size-2.5 rounded-sm border border-border/50", c)} />
            ),
          )}
          <span className="text-[10px] text-muted-foreground">More</span>
        </div>
      </div>

      <div className="mt-4 grid grid-flow-col grid-rows-7 grid-cols-4 gap-1">
        {grid.map((d) => (
          <div
            key={d.day}
            title={`${dayLabel(d.day)} — ${d.xp} XP, ${d.quests} quest${d.quests === 1 ? "" : "s"}`}
            className={cn(
              "aspect-square w-full rounded-sm border transition-transform hover:scale-110",
              intensity(d.xp),
            )}
          />
        ))}
      </div>
    </section>
  );
}

/**
 * Streak detail: current, longest, and progress toward the next milestone.
 */
export function StreakPanel({
  streak,
  longestStreak,
}: {
  streak: number;
  longestStreak: number;
}) {
  const MILESTONES = [3, 7, 30, 100];
  const next = MILESTONES.find((m) => m > streak) ?? null;
  const percent = next ? (streak / next) * 100 : 100;

  return (
    <section aria-label="Streak details" className="panel rounded-xl p-5">
      <div className="flex items-center gap-2">
        <Flame className="size-4 text-[#e0453a]" aria-hidden="true" />
        <h2 className="font-display text-sm font-bold tracking-[0.14em] text-foreground uppercase">
          Streak
        </h2>
      </div>

      <div className="mt-3 flex items-end gap-6">
        <div>
          <p className="font-display text-3xl font-bold text-gold-gradient tabular-nums">
            {formatNumber(streak)}
          </p>
          <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            Current
          </p>
        </div>
        <div>
          <p className="text-2xl font-bold tabular-nums text-foreground/80">
            {formatNumber(longestStreak)}
          </p>
          <p className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
            Longest
          </p>
        </div>
      </div>

      <div className="mt-4">
        {next ? (
          <>
            <div className="flex justify-between text-[11px] text-muted-foreground">
              <span>Next milestone</span>
              <span>
                {formatNumber(streak)} / {next} days
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-secondary">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#e0453a] to-[#f5e08c] transition-[width] duration-700"
                style={{ width: `${Math.max(4, percent)}%` }}
              />
            </div>
          </>
        ) : (
          <p className="text-xs text-[#e8c95c]">
            Every milestone conquered. The System bows.
          </p>
        )}
      </div>
    </section>
  );
}
