import {
  AvatarGlyph,
  ClassGlyph,
  avatarOptions,
  classOptions,
} from "@/components/ascension";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";
import { useMutation } from "convex/react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Loader2, Sparkles, Swords } from "lucide-react";
import { useState } from "react";
import { Navigate, useNavigate } from "react-router";
import { toast } from "sonner";
import { useCharacter } from "@/hooks/use-character";

export default function CharacterCreation() {
  const navigate = useNavigate();
  const createCharacter = useMutation(api.characters.createCharacter);
  const { isLoading, character } = useCharacter();

  // All hooks must run unconditionally (before any early returns).
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [avatarId, setAvatarId] = useState<string | null>(null);
  const [classId, setClassId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Already awakened — send them to the System.
  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="size-6 animate-spin text-[#d4af37]" />
      </main>
    );
  }
  if (character !== null) {
    return <Navigate to="/dashboard" replace />;
  }

  const nameError =
    name.trim().length === 0
      ? null
      : name.trim().length < 2
        ? "Name must be at least 2 characters."
        : name.trim().length > 24
          ? "Name must be 24 characters or fewer."
          : null;

  const canContinue =
    name.trim().length >= 2 &&
    name.trim().length <= 24 &&
    !nameError &&
    avatarId !== null;

  const canAwaken = canContinue && classId !== null;

  const handleAwaken = async () => {
    if (!canAwaken) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await createCharacter({
        name: name.trim(),
        classId,
        avatarId,
      });
      toast.success("Character created. Welcome to the System.");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to create character.",
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="system-grid relative flex min-h-screen flex-col">
      <div
        aria-hidden="true"
        className="aura-gold pointer-events-none absolute -top-40 left-1/2 size-[36rem] -translate-x-1/2"
      />

      <div className="relative z-10 mx-auto w-full max-w-lg px-4 py-10">
        {/* Heading */}
        <div className="text-center">
          <p className="font-display text-xs tracking-[0.3em] text-[#d4af37] uppercase">
            Character Creation
          </p>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-[0.06em]">
            <span className="text-gold-gradient">Awaken</span>
            <span className="text-foreground"> Your Hunter</span>
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm text-muted-foreground">
            The System requires an identity. Choose your name, your sigil, and
            the path you will walk.
          </p>
        </div>

        {/* Stepper */}
        <div className="mx-auto mt-8 flex w-full max-w-xs items-center gap-2" aria-hidden="true">
          {[
            { step: 1, label: "Identity" },
            { step: 2, label: "Class" },
          ].map((item) => (
            <div key={item.step} className="flex flex-1 flex-col gap-1.5">
              <div
                className={cn(
                  "h-1 rounded-full transition-colors",
                  step >= item.step ? "bg-[#d4af37]" : "bg-secondary",
                )}
              />
              <span
                className={cn(
                  "text-center text-[10px] font-semibold tracking-[0.14em] uppercase",
                  step >= item.step ? "text-[#e8c95c]" : "text-muted-foreground",
                )}
              >
                {item.label}
              </span>
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.section
              key="identity"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25 }}
              className="panel mt-6 rounded-xl p-5 sm:p-6"
            >
              <div className="space-y-1.5">
                <Label htmlFor="character-name">Character Name</Label>
                <Input
                  id="character-name"
                  placeholder="e.g. Sung Jinwoo"
                  value={name}
                  maxLength={24}
                  onChange={(e) => setName(e.target.value)}
                  aria-invalid={nameError !== null}
                  autoFocus
                />
                {nameError ? (
                  <p className="text-xs text-[#f0705f]" role="alert">
                    {nameError}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    2–24 characters. This name will be etched into the System.
                  </p>
                )}
              </div>

              <fieldset className="mt-6">
                <legend className="text-sm font-medium text-foreground">
                  Avatar Sigil
                </legend>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Choose the emblem that marks your character.
                </p>
                <div className="mt-3 grid grid-cols-4 gap-2.5">
                  {avatarOptions().map((avatar) => {
                    const selected = avatarId === avatar.id;
                    return (
                      <button
                        key={avatar.id}
                        type="button"
                        onClick={() => setAvatarId(avatar.id)}
                        aria-pressed={selected}
                        aria-label={avatar.name}
                        className={cn(
                          "flex flex-col items-center gap-1.5 rounded-lg border p-2 transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                          selected
                            ? "border-[#d4af37] bg-[#d4af37]/10 shadow-[0_0_16px_-4px_rgba(212,175,55,0.5)]"
                            : "border-border hover:border-[#d4af37]/50",
                        )}
                      >
                        <AvatarGlyph avatarId={avatar.id} size="md" />
                        <span className="text-[10px] font-medium text-muted-foreground">
                          {avatar.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              <Button
                type="button"
                size="lg"
                className="mt-6 w-full"
                disabled={!canContinue}
                onClick={() => setStep(2)}
              >
                Continue
                <ArrowRight className="size-4" aria-hidden="true" />
              </Button>
            </motion.section>
          )}

          {step === 2 && (
            <motion.section
              key="class"
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -24 }}
              transition={{ duration: 0.25 }}
              className="mt-6 space-y-3"
            >
              {classOptions().map((cls) => {
                const selected = classId === cls.id;
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => setClassId(cls.id)}
                    aria-pressed={selected}
                    className={cn(
                      "panel w-full rounded-xl p-4 text-left transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                      selected
                        ? "border-[#d4af37] shadow-[0_0_24px_-6px_rgba(212,175,55,0.55)]"
                        : "hover:border-[#d4af37]/50",
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className="flex size-11 shrink-0 items-center justify-center rounded-lg border border-white/10"
                        style={{
                          background: `linear-gradient(135deg, ${cls.gradient[0]}, ${cls.gradient[1]})`,
                        }}
                      >
                        <ClassGlyph classId={cls.id} iconClassName="size-5 text-white" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="font-display text-sm font-bold tracking-[0.1em] text-foreground">
                            {cls.name}
                          </h3>
                          {selected && (
                            <span className="rounded border border-[#d4af37]/50 bg-[#d4af37]/15 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#e8c95c] uppercase">
                              Selected
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {cls.description}
                        </p>
                        <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold" style={{ color: cls.accent }}>
                          <Sparkles className="size-3" aria-hidden="true" />
                          {cls.perk}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}

              <div className="flex gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="flex-1"
                  onClick={() => setStep(1)}
                  disabled={isSubmitting}
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Back
                </Button>
                <Button
                  type="button"
                  size="lg"
                  className="flex-1"
                  disabled={!canAwaken || isSubmitting}
                  onClick={handleAwaken}
                >
                  {isSubmitting ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <>
                      <Swords className="size-4" aria-hidden="true" />
                      Awaken
                    </>
                  )}
                </Button>
              </div>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
