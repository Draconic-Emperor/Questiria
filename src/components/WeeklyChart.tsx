import { formatNumber } from "@/lib/game-core";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";
import { Flame, Gem, Swords } from "lucide-react";

interface ActivityDay {
  day: string;
  label: string;
  xp: number;
  quests: number;
}

interface WeeklyChartProps {
  days: ActivityDay[];
  xp7d: number;
  quests7d: number;
  activeDays28: number;
}

/**
 * Compact 7-day XP bar chart with summary stats. Pure divs — no chart lib.
 */
export function WeeklyChart({
  days,
  xp7d,
  quests7d,
  activeDays28,
}: WeeklyChartProps) {
  const maxXp = Math.max(...days.map((d) => d.xp), 1);
  const todayIdx = days.length - 1;

  return (
    <section aria-label="Weekly activity" className="panel rounded-xl p-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-sm font-bold tracking-[0.14em] text-foreground uppercase">
            Weekly Yield
          </h2>
          <p className="mt-0.5 text-xs text-muted-foreground">
            XP earned over the last 7 days
          </p>
        </div>
        <p className="font-display text-xl font-bold text-gold-gradient tabular-nums">
          {formatNumber(xp7d)}
        </p>
      </div>

      {/* Bars */}
      <div className="mt-4 flex h-24 items-end gap-1.5" role="img" aria-label={`Daily XP for the last ${days.length} days`}>
        {days.map((d, i) => {
          const heightPct = Math.max((d.xp / maxXp) * 100, d.xp > 0 ? 8 : 3);
          const isToday = i === todayIdx;
          return (
            <div key={d.day} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
              <motion.div
                initial={{ height: 0 }}
                animate={{ height: `${heightPct}%` }}
                transition={{ duration: 0.5, delay: i * 0.05, ease: "easeOut" }}
                className={cn(
                  "w-full rounded-sm",
                  d.xp > 0
                    ? isToday
                      ? "bg-gradient-to-t from-[#9c7c1e] to-[#f5e08c]"
                      : "bg-[#d4af37]/45"
                    : "bg-secondary",
                )}
                title={`${d.label}: ${d.xp} XP, ${d.quests} quest${d.quests === 1 ? "" : "s"}`}
              />
              <span
                className={cn(
                  "text-[9px] font-medium",
                  isToday ? "text-[#e8c95c]" : "text-muted-foreground",
                )}
              >
                {d.label[0]}
              </span>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="mt-4 grid grid-cols-3 divide-x divide-border rounded-lg border border-border bg-secondary/30">
        {[
          { icon: Swords, value: formatNumber(quests7d), label: "Quests" },
          { icon: Flame, value: formatNumber(activeDays28), label: "Active Days" },
          { icon: Gem, value: formatNumber(Math.round(xp7d / days.length || 0)), label: "XP / Day" },
        ].map((stat) => (
          <div key={stat.label} className="flex flex-col items-center gap-0.5 py-2.5">
            <stat.icon className="size-3.5 text-[#d4af37]" aria-hidden="true" />
            <span className="text-sm font-bold tabular-nums text-foreground">
              {stat.value}
            </span>
            <span className="text-[10px] font-medium tracking-wide text-muted-foreground uppercase">
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
