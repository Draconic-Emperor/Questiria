import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  AVATARS,
  CLASSES,
  DIFFICULTIES,
  type AvatarIcon,
  type ClassDef,
  type Difficulty,
  getAvatar,
  getClass,
} from "@/lib/game-core";
import {
  Cpu,
  Crown,
  Eye,
  Flame,
  Mountain,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

// ---------------------------------------------------------------------------
// Brand mark
// ---------------------------------------------------------------------------

export function AscensionMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className}
      role="img"
      aria-label="Ascension mark"
    >
      <defs>
        <linearGradient id="asc-gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f5e08c" />
          <stop offset="50%" stopColor="#d4af37" />
          <stop offset="100%" stopColor="#9c7c1e" />
        </linearGradient>
      </defs>
      <rect
        x="11"
        y="11"
        width="26"
        height="26"
        rx="4"
        transform="rotate(45 24 24)"
        fill="none"
        stroke="url(#asc-gold)"
        strokeWidth="2"
      />
      <path
        d="M16 27 L24 16.5 L32 27"
        fill="none"
        stroke="url(#asc-gold)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16 33 L24 23.5 L32 33"
        fill="none"
        stroke="url(#asc-gold)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.5"
      />
    </svg>
  );
}

// ---------------------------------------------------------------------------
// XP bar
// ---------------------------------------------------------------------------

export function XpBar({
  percent,
  className,
}: {
  percent: number;
  className?: string;
}) {
  const clamped = Math.max(0, Math.min(100, percent));
  return (
    <div
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      className={cn(
        "h-2.5 w-full overflow-hidden rounded-full border border-border bg-secondary/70",
        className,
      )}
    >
      <div
        className="xp-sheen h-full rounded-full bg-gradient-to-r from-[#9c7c1e] via-[#d4af37] to-[#f5e08c] transition-[width] duration-700 ease-out"
        style={{ width: `${Math.max(clamped, clamped > 0 ? 4 : 0)}%` }}
      />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Icon glyphs
// ---------------------------------------------------------------------------

const AVATAR_ICON_MAP: Record<AvatarIcon, LucideIcon> = {
  flame: Flame,
  swords: Swords,
  eye: Eye,
  zap: Zap,
  shield: Shield,
  crown: Crown,
  skull: Skull,
  sparkles: Sparkles,
};

const CLASS_ICON_MAP: Record<ClassDef["icon"], LucideIcon> = {
  swords: Swords,
  moon: Sparkles,
  mountain: Mountain,
  sparkles: Sparkles,
  cpu: Cpu,
  shield: Shield,
};

const AVATAR_SIZES = {
  sm: "size-9 [&_svg]:size-4 rounded-md",
  md: "size-12 [&_svg]:size-5 rounded-lg",
  lg: "size-20 [&_svg]:size-8 rounded-xl",
  xl: "size-28 [&_svg]:size-11 rounded-2xl",
} as const;

export function AvatarGlyph({
  avatarId,
  size = "md",
  className,
}: {
  avatarId: string;
  size?: keyof typeof AVATAR_SIZES;
  className?: string;
}) {
  const avatar = getAvatar(avatarId);
  const Icon = AVATAR_ICON_MAP[avatar.icon] ?? Flame;
  return (
    <div
      aria-hidden="true"
      className={cn(
        "flex shrink-0 items-center justify-center border border-white/15 text-white shadow-inner",
        AVATAR_SIZES[size],
        className,
      )}
      style={{
        background: `linear-gradient(135deg, ${avatar.gradient[0]}, ${avatar.gradient[1]})`,
      }}
    >
      <Icon strokeWidth={1.8} />
    </div>
  );
}

export function ClassGlyph({
  classId,
  className,
  iconClassName,
}: {
  classId: string;
  className?: string;
  iconClassName?: string;
}) {
  const cls = getClass(classId);
  const Icon = CLASS_ICON_MAP[cls.icon] ?? Swords;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-6 items-center justify-center",
        className,
      )}
      style={{ color: cls.accent }}
    >
      <Icon className={cn("size-full", iconClassName)} strokeWidth={1.8} />
    </span>
  );
}

export function avatarOptions() {
  return AVATARS;
}

export function classOptions() {
  return CLASSES;
}

// ---------------------------------------------------------------------------
// Badges
// ---------------------------------------------------------------------------

const DIFFICULTY_STYLES: Record<Difficulty, { dot: string; text: string }> = {
  easy: { dot: "bg-emerald-400", text: "text-emerald-300" },
  medium: { dot: "bg-[#d4af37]", text: "text-[#e8c95c]" },
  hard: { dot: "bg-[#e0453a]", text: "text-[#f0705f]" },
};

export function DifficultyBadge({
  difficulty,
  className,
}: {
  difficulty: Difficulty;
  className?: string;
}) {
  const style = DIFFICULTY_STYLES[difficulty];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 text-xs font-medium",
        style.text,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", style.dot)} aria-hidden="true" />
      {DIFFICULTIES[difficulty].label}
    </span>
  );
}

export function RankBadge({
  rank,
  className,
}: {
  rank: string;
  className?: string;
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-[#d4af37]/40 bg-[#d4af37]/10 font-display text-[11px] tracking-[0.14em] text-[#e8c95c] uppercase",
        className,
      )}
    >
      {rank}
    </Badge>
  );
}

// ---------------------------------------------------------------------------
// Stat tile
// ---------------------------------------------------------------------------

export function StatTile({
  icon,
  value,
  label,
  className,
}: {
  icon: ReactNode;
  value: ReactNode;
  label: string;
  className?: string;
}) {
  return (
    <div className={cn("panel rounded-lg p-3", className)}>
      <div className="flex items-center gap-1.5 text-[#d4af37]">{icon}</div>
      <p className="mt-1.5 text-xl font-bold tabular-nums text-foreground">
        {value}
      </p>
      <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
        {label}
      </p>
    </div>
  );
}
