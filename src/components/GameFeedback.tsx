import { AscensionMark } from "@/components/ascension";
import { Button } from "@/components/ui/button";
import type { CompleteQuestResult } from "@/convex/quests";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronRight, Sparkles, Trophy } from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";

interface LevelUpState {
  oldLevel: number;
  newLevel: number;
  rankChanged: boolean;
  newRank: string;
  achievements: CompleteQuestResult["unlockedAchievements"];
}

interface GameFeedbackValue {
  celebrate: (result: CompleteQuestResult) => void;
}

const GameFeedbackContext = createContext<GameFeedbackValue | null>(null);

export function useGameFeedback(): GameFeedbackValue {
  const ctx = useContext(GameFeedbackContext);
  if (!ctx) {
    throw new Error("useGameFeedback must be used within GameFeedbackProvider");
  }
  return ctx;
}

function AchievementToast({ name, description }: { name: string; description: string }) {
  return (
    <div className="panel panel-glow flex w-[min(92vw,360px)] items-center gap-3 rounded-lg p-3">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-md border border-[#d4af37]/50 bg-[#d4af37]/15 text-[#e8c95c]">
        <Trophy className="size-5" />
      </div>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-[0.14em] text-[#d4af37] uppercase">
          Achievement Unlocked
        </p>
        <p className="truncate text-sm font-semibold text-foreground">{name}</p>
        <p className="truncate text-xs text-muted-foreground">{description}</p>
      </div>
    </div>
  );
}

export function GameFeedbackProvider({ children }: { children: ReactNode }) {
  const [levelUp, setLevelUp] = useState<LevelUpState | null>(null);

  const celebrate = useCallback((result: CompleteQuestResult) => {
    toast.success(`${result.questTitle} — cleared`, {
      description: `+${result.xpGain} XP earned`,
    });

    if (result.leveledUp) {
      setLevelUp({
        oldLevel: result.oldLevel,
        newLevel: result.newLevel,
        rankChanged: result.rankChanged,
        newRank: result.newRank,
        achievements: result.unlockedAchievements,
      });
    } else {
      for (const achievement of result.unlockedAchievements) {
        toast.custom(
          () => <AchievementToast name={achievement.name} description={achievement.description} />,
          { duration: 5000 },
        );
      }
    }
  }, []);

  const value = useMemo(() => ({ celebrate }), [celebrate]);

  return (
    <GameFeedbackContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {levelUp && (
          <LevelUpModal state={levelUp} onClose={() => setLevelUp(null)} />
        )}
      </AnimatePresence>
    </GameFeedbackContext.Provider>
  );
}

function LevelUpModal({
  state,
  onClose,
}: {
  state: LevelUpState;
  onClose: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Level up"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.92, opacity: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 22 }}
        className="panel panel-glow animate-level-burst relative w-full max-w-sm overflow-hidden rounded-xl p-8 text-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* rotating rune ring */}
        <div
          aria-hidden="true"
          className="animate-rune-spin pointer-events-none absolute -top-24 left-1/2 size-72 -translate-x-1/2 rounded-full border border-dashed border-[#d4af37]/25"
        />
        <div
          aria-hidden="true"
          className="aura-gold pointer-events-none absolute -top-20 left-1/2 size-64 -translate-x-1/2"
        />

        <div className="relative">
          <p className="font-display text-xs tracking-[0.35em] text-[#d4af37] uppercase">
            The System Acknowledges You
          </p>
          <div className="relative mx-auto mt-4 flex size-24 items-center justify-center">
            <AscensionMark className="absolute inset-0 size-full opacity-90" />
            <motion.span
              key={state.newLevel}
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: "spring", stiffness: 300, damping: 15 }}
              className="font-display text-3xl font-bold text-gold-gradient"
            >
              {state.newLevel}
            </motion.span>
          </div>
          <h2 className="font-display mt-4 text-3xl font-bold tracking-[0.12em] text-gold-gradient">
            LEVEL UP
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Level {state.oldLevel} →{" "}
            <span className="font-semibold text-[#e8c95c]">{state.newLevel}</span>
          </p>

          {state.rankChanged && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mt-4 inline-flex items-center gap-2 rounded-md border border-[#d4af37]/40 bg-[#d4af37]/10 px-3 py-1.5 font-display text-xs tracking-[0.2em] text-[#e8c95c] uppercase"
            >
              <Sparkles className="size-3.5" />
              Rank ascended — {state.newRank}
            </motion.p>
          )}

          {state.achievements.length > 0 && (
            <div className="mt-5 space-y-2">
              {state.achievements.map((achievement) => (
                  <motion.div
                    key={achievement.id}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 }}
                    className="flex items-center gap-3 rounded-lg border border-[#d4af37]/25 bg-[#d4af37]/5 p-2.5 text-left"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-[#d4af37]/15 text-[#e8c95c]">
                      <Trophy className="size-4" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold text-foreground">
                        {achievement.name}
                      </span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {achievement.description}
                      </span>
                    </span>
                  </motion.div>
              ))}
            </div>
          )}

          <Button
            onClick={onClose}
            className="mt-6 w-full font-display tracking-[0.18em]"
            size="lg"
          >
            Continue
            <ChevronRight className="size-4" />
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
