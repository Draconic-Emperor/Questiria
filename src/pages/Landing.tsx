import { AscensionMark } from "@/components/ascension";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Crown,
  Flame,
  Medal,
  Shield,
  Swords,
  Trophy,
  Zap,
} from "lucide-react";
import { Link } from "react-router";

const FEATURES = [
  {
    icon: Swords,
    title: "Daily Quests",
    description:
      "Six system-issued trials every day — hydrate, read, train, learn. Forge custom quests for your own path.",
  },
  {
    icon: Zap,
    title: "XP & Levels",
    description:
      "Every cleared quest feeds the System. Watch the bar fill, break through, and claim your next level.",
  },
  {
    icon: Trophy,
    title: "Achievements",
    description:
      "From First Quest to Quest Master — honors that mark every milestone of your ascent.",
  },
  {
    icon: Flame,
    title: "Streaks",
    description:
      "Miss a day and the streak resets. Consistency is the stat that compounds.",
  },
  {
    icon: Crown,
    title: "Ranks & Classes",
    description:
      "Choose from Hunter to Shadow Monarch, each with its own XP specialization. Rise from Novice to Legend.",
  },
  {
    icon: Shield,
    title: "Real Progress",
    description:
      "No vanity metrics. Your character only grows when you do — in the real world.",
  },
];

const CLASSES_PREVIEW = [
  { name: "Hunter", perk: "Balanced progression", icon: Swords },
  { name: "Shadow Monarch", perk: "+25% XP on all quests", icon: Crown },
  { name: "Murim Warrior", perk: "Strength-focused", icon: Flame },
  { name: "Titan", perk: "Endurance-focused", icon: Shield },
];

const RANK_LADDER = [
  { rank: "Novice", levels: "Lv. 1–10" },
  { rank: "Adept", levels: "Lv. 11–20" },
  { rank: "Elite", levels: "Lv. 21–30" },
  { rank: "Master", levels: "Lv. 31–50" },
  { rank: "Legend", levels: "Lv. 51+" },
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
};

export default function Landing() {
  const { isAuthenticated, isLoading } = useAuth();

  const primaryHref = isLoading
    ? "/auth"
    : isAuthenticated
      ? "/dashboard"
      : "/auth";

  return (
    <div className="system-grid relative min-h-screen bg-background">
      {/* ambient gold auras */}
      <div
        aria-hidden="true"
        className="aura-gold pointer-events-none absolute -top-40 left-1/2 size-[42rem] -translate-x-1/2"
      />
      <div
        aria-hidden="true"
        className="aura-gold pointer-events-none absolute top-[55%] -left-56 size-[30rem] opacity-60"
      />

      {/* Header */}
      <header className="relative z-10 mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4">
        <div className="flex items-center gap-2.5">
          <AscensionMark className="size-8" />
          <span className="font-display text-base font-bold tracking-[0.28em] text-gold-gradient">
            ASCENSION
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button asChild variant="ghost" className="text-muted-foreground hover:text-foreground">
            <Link to="/auth">Sign in</Link>
          </Button>
          <Button asChild className="hidden sm:inline-flex">
            <Link to="/auth">Enter the System</Link>
          </Button>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto flex w-full max-w-4xl flex-col items-center px-4 pt-14 pb-20 text-center sm:pt-20">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-2 rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 px-3.5 py-1.5 text-[11px] font-semibold tracking-[0.22em] text-[#e8c95c] uppercase"
        >
          <span className="size-1.5 animate-pulse rounded-full bg-[#d4af37]" aria-hidden="true" />
          The System is calling
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="font-display mt-6 text-4xl leading-tight font-bold tracking-[0.08em] text-balance sm:text-6xl"
        >
          <span className="text-foreground">TURN YOUR LIFE INTO</span>
          <br />
          <span className="text-gold-gradient">AN RPG</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35, duration: 0.6 }}
          className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg"
        >
          Complete real-world quests. Earn XP. Level up, unlock achievements,
          and maintain your streak while the System tracks your ascent from
          Novice to Legend.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row"
        >
          <Button asChild size="lg" className="font-display h-12 tracking-[0.16em]">
            <Link to={primaryHref}>
              Begin Your Ascension
              <ArrowRight className="size-4" />
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="outline"
            className="font-display h-12 border-[#d4af37]/40 bg-transparent tracking-[0.16em] hover:bg-[#d4af37]/10"
          >
            <a href="#mechanics">View the System</a>
          </Button>
        </motion.div>

        {/* Stat strip */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, duration: 0.6 }}
          className="mt-14 grid w-full max-w-lg grid-cols-3 gap-3"
        >
          {[
            { value: "6", label: "Daily Quests" },
            { value: "6", label: "Classes" },
            { value: "5", label: "Ranks" },
          ].map((stat) => (
            <div key={stat.label} className="panel rounded-lg px-3 py-4 text-center">
              <p className="font-display text-2xl font-bold text-gold-gradient">
                {stat.value}
              </p>
              <p className="mt-0.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
                {stat.label}
              </p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features */}
      <section id="mechanics" className="relative z-10 mx-auto w-full max-w-5xl px-4 py-16">
        <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="text-center">
          <p className="font-display text-xs tracking-[0.3em] text-[#d4af37] uppercase">
            System Mechanics
          </p>
          <h2 className="font-display mt-3 text-2xl font-bold tracking-wide sm:text-3xl">
            The Rules of Ascension
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
            A progression engine built on discipline — every mechanic maps to a
            real-world action.
          </p>
        </motion.div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature, index) => (
            <motion.div
              key={feature.title}
              {...fadeUp}
              transition={{ duration: 0.5, delay: index * 0.07 }}
              className="panel group rounded-xl p-5 transition-colors hover:border-[#d4af37]/40"
            >
              <div className="flex size-10 items-center justify-center rounded-lg border border-[#d4af37]/30 bg-[#d4af37]/10 text-[#e8c95c] transition-transform group-hover:scale-110">
                <feature.icon className="size-5" strokeWidth={1.8} />
              </div>
              <h3 className="mt-4 text-sm font-semibold tracking-wide text-foreground">
                {feature.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Classes preview */}
      <section className="relative z-10 mx-auto w-full max-w-5xl px-4 py-16">
        <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="text-center">
          <p className="font-display text-xs tracking-[0.3em] text-[#d4af37] uppercase">
            Choose Your Path
          </p>
          <h2 className="font-display mt-3 text-2xl font-bold tracking-wide sm:text-3xl">
            Six Classes. One Ascent.
          </h2>
        </motion.div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {CLASSES_PREVIEW.map((cls, index) => (
            <motion.div
              key={cls.name}
              {...fadeUp}
              transition={{ duration: 0.5, delay: index * 0.07 }}
              className="panel rounded-xl p-5 text-center"
            >
              <div className="mx-auto flex size-12 items-center justify-center rounded-full border border-[#d4af37]/30 bg-[#d4af37]/10 text-[#e8c95c]">
                <cls.icon className="size-6" strokeWidth={1.8} />
              </div>
              <h3 className="font-display mt-4 text-sm font-semibold tracking-[0.12em] text-foreground">
                {cls.name}
              </h3>
              <p className="mt-1 text-xs text-muted-foreground">{cls.perk}</p>
            </motion.div>
          ))}
        </div>
        <motion.p {...fadeUp} transition={{ duration: 0.5 }} className="mt-6 text-center text-sm text-muted-foreground">
          …and two more paths await within the System.
        </motion.p>
      </section>

      {/* Rank ladder */}
      <section className="relative z-10 mx-auto w-full max-w-3xl px-4 py-16">
        <motion.div {...fadeUp} transition={{ duration: 0.5 }} className="text-center">
          <p className="font-display text-xs tracking-[0.3em] text-[#d4af37] uppercase">
            The Ladder
          </p>
          <h2 className="font-display mt-3 text-2xl font-bold tracking-wide sm:text-3xl">
            From Novice to Legend
          </h2>
        </motion.div>

        <div className="mt-10 space-y-2.5">
          {RANK_LADDER.map((step, index) => (
            <motion.div
              key={step.rank}
              {...fadeUp}
              transition={{ duration: 0.5, delay: index * 0.06 }}
              className="panel flex items-center justify-between rounded-lg px-5 py-3.5"
              style={{ marginLeft: `${index * 6}%`, marginRight: `${(4 - index) * 3}%` }}
            >
              <span className="font-display text-sm font-bold tracking-[0.2em] text-[#e8c95c] uppercase">
                {step.rank}
              </span>
              <span className="text-xs text-muted-foreground">{step.levels}</span>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 mx-auto w-full max-w-3xl px-4 py-16 pb-24">
        <motion.div
          {...fadeUp}
          transition={{ duration: 0.6 }}
          className="panel panel-glow relative overflow-hidden rounded-2xl px-6 py-12 text-center"
        >
          <div
            aria-hidden="true"
            className="aura-gold pointer-events-none absolute -top-24 left-1/2 size-80 -translate-x-1/2"
          />
          <div className="relative">
            <Medal className="mx-auto size-10 text-[#d4af37]" strokeWidth={1.5} />
            <h2 className="font-display mt-4 text-2xl font-bold tracking-[0.08em] sm:text-3xl">
              The System Does Not Wait
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground">
              Create your character, claim your daily quests, and take the first
              step of the climb. Your streak starts the day you do.
            </p>
            <Button asChild size="lg" className="font-display mt-7 h-12 tracking-[0.16em]">
              <Link to={primaryHref}>
                Start Ascending
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </motion.div>

        <p className="mt-10 text-center text-xs text-muted-foreground">
          ASCENSION — a manhwa-inspired progression system for real life.
        </p>
      </section>
    </div>
  );
}
