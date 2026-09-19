import { QuestCard, type QuestCardData } from "@/components/QuestCard";
import { AppShell } from "@/components/AppShell";
import { CharacterGate } from "@/components/CharacterGate";
import { GameFeedbackProvider } from "@/components/GameFeedback";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import { DIFFICULTIES, DIFFICULTY_ORDER, type Difficulty } from "@/lib/game-core";
import { cn } from "@/lib/utils";
import { useMutation } from "convex/react";
import { Loader2, Plus, Swords } from "lucide-react";
import { useEffect, useState } from "react";
import { useQuery } from "convex/react";
import { useSearchParams } from "react-router";
import { toast } from "sonner";

type DialogMode =
  | { kind: "closed" }
  | { kind: "create" }
  | { kind: "edit"; quest: QuestCardData }
  | { kind: "delete"; quest: QuestCardData };

interface FormState {
  title: string;
  description: string;
  difficulty: Difficulty;
}

const EMPTY_FORM: FormState = {
  title: "",
  description: "",
  difficulty: "easy",
};

function QuestDialogContent({
  mode,
  onClose,
}: {
  mode: Exclude<DialogMode, { kind: "closed" }>;
  onClose: () => void;
}) {
  const isEdit = mode.kind === "edit";
  const isDelete = mode.kind === "delete";
  const [form, setForm] = useState<FormState>(
    mode.kind === "edit"
      ? {
          title: mode.quest.title,
          description: mode.quest.description,
          difficulty: mode.quest.difficulty,
        }
      : EMPTY_FORM,
  );
  const [isSaving, setIsSaving] = useState(false);

  const titleError =
    form.title.trim().length === 0
      ? "Title is required."
      : form.title.trim().length < 2
        ? "Title must be at least 2 characters."
        : form.title.trim().length > 80
          ? "Title must be 80 characters or fewer."
          : null;
  const descriptionError =
    form.description.trim().length > 300
      ? "Description must be 300 characters or fewer."
      : null;
  const isValid = !titleError && !descriptionError;

  const createQuest = useMutation(api.quests.createQuest);
  const updateQuest = useMutation(api.quests.updateQuest);
  const deleteQuest = useMutation(api.quests.deleteQuest);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isValid) return;
    setIsSaving(true);
    try {
      if (mode.kind === "create") {
        await createQuest({
          title: form.title,
          description: form.description,
          difficulty: form.difficulty,
        });
        toast.success("Quest forged. It is available today.");
      } else if (mode.kind === "edit") {
        await updateQuest({
          questId: mode.quest._id,
          title: form.title,
          description: form.description,
          difficulty: form.difficulty,
        });
        toast.success("Quest updated.");
      } else if (mode.kind === "delete") {
        await deleteQuest({ questId: mode.quest._id });
        toast.success("Quest removed.");
      }
      onClose();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Something went wrong.",
      );
      setIsSaving(false);
    }
  };

  if (isDelete) {
    const quest = mode.quest;
    return (
      <DialogContent className="panel max-w-sm rounded-xl">
        <DialogHeader>
          <DialogTitle className="font-display tracking-[0.08em]">
            Banish Quest
          </DialogTitle>
          <DialogDescription>
            Permanently delete "{quest.title}"? This cannot be undone. Past
            completions remain in your history.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={handleSubmit} disabled={isSaving}>
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              "Delete"
            )}
          </Button>
          <span className="sr-only">
            {quest.title} deletion
          </span>
        </DialogFooter>
      </DialogContent>
    );
  }

  return (
    <DialogContent className="panel max-w-md rounded-xl">
      <DialogHeader>
        <DialogTitle className="font-display tracking-[0.08em]">
          {isEdit ? "Edit Quest" : "Forge New Quest"}
        </DialogTitle>
        <DialogDescription>
          {isEdit
            ? "Adjust the trial. Its XP value updates with difficulty."
            : "Define a custom trial. Clear it daily to earn XP."}
        </DialogDescription>
      </DialogHeader>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="quest-title">Title</Label>
          <Input
            id="quest-title"
            value={form.title}
            maxLength={80}
            placeholder="e.g. Morning Run"
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            aria-invalid={titleError !== null}
            disabled={isSaving}
            autoFocus
          />
          {titleError && (
            <p className="text-xs text-[#f0705f]" role="alert">
              {titleError}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="quest-description">Description</Label>
          <Textarea
            id="quest-description"
            value={form.description}
            maxLength={300}
            rows={3}
            placeholder="What exactly must be done?"
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
            disabled={isSaving}
          />
          {descriptionError ? (
            <p className="text-xs text-[#f0705f]" role="alert">
              {descriptionError}
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Optional. {300 - form.description.trim().length} characters left.
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label>Difficulty</Label>
          <div className="grid grid-cols-3 gap-2">
            {DIFFICULTY_ORDER.map((d) => {
              const active = form.difficulty === d;
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, difficulty: d }))}
                  aria-pressed={active}
                  className={cn(
                    "rounded-lg border px-2 py-2.5 text-center transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                    active
                      ? "border-[#d4af37] bg-[#d4af37]/10"
                      : "border-border hover:border-[#d4af37]/50",
                  )}
                >
                  <span
                    className={cn(
                      "block text-sm font-semibold",
                      d === "easy" && "text-emerald-300",
                      d === "medium" && "text-[#e8c95c]",
                      d === "hard" && "text-[#f0705f]",
                    )}
                  >
                    {DIFFICULTIES[d].label}
                  </span>
                  <span className="mt-0.5 block text-[11px] text-muted-foreground">
                    {DIFFICULTIES[d].xp} XP
                  </span>
                </button>
              );
            })}
          </div>
          <p className="text-xs text-muted-foreground">
            {DIFFICULTIES[form.difficulty].description}
          </p>
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" disabled={!isValid || isSaving}>
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : isEdit ? (
              "Save Changes"
            ) : (
              "Forge Quest"
            )}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

function QuestsContent() {
  const [searchParams, setSearchParams] = useSearchParams();
  const questsResult = useQuery(api.quests.listQuests, {});
  const quests: QuestCardData[] = questsResult?.quests ?? [];
  const [dialog, setDialog] = useState<DialogMode>({ kind: "closed" });

  // Support the dashboard "Create Quest" deep link (?new=1).
  useEffect(() => {
    if (searchParams.get("new") === "1") {
      setDialog({ kind: "create" });
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const systemQuests = quests.filter((q) => q.isSystem);
  const customQuests = quests.filter((q) => !q.isSystem);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-xl font-bold tracking-[0.08em]">
            Quest Board
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Each quest can be cleared once per day.
          </p>
        </div>
        <Button onClick={() => setDialog({ kind: "create" })}>
          <Plus className="size-4" aria-hidden="true" />
          New
        </Button>
      </div>

      {questsResult === undefined ? (
        <div className="space-y-2.5">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="panel h-24 animate-pulse rounded-lg" />
          ))}
        </div>
      ) : (
        <>
          {systemQuests.length > 0 && (
            <section aria-label="System quests" className="space-y-2.5">
              <h2 className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                System Quests
              </h2>
              {systemQuests.map((quest) => (
                <QuestCard
                  key={quest._id}
                  quest={quest}
                  onEdit={(q) => setDialog({ kind: "edit", quest: q })}
                  onDelete={(q) => setDialog({ kind: "delete", quest: q })}
                />
              ))}
            </section>
          )}

          {customQuests.length > 0 ? (
            <section aria-label="Custom quests" className="space-y-2.5">
              <h2 className="text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase">
                Custom Quests
              </h2>
              {customQuests.map((quest) => (
                <QuestCard
                  key={quest._id}
                  quest={quest}
                  onEdit={(q) => setDialog({ kind: "edit", quest: q })}
                  onDelete={(q) => setDialog({ kind: "delete", quest: q })}
                />
              ))}
            </section>
          ) : (
            <section aria-label="Custom quests" className="panel rounded-lg p-5 text-center">
              <Swords className="mx-auto size-8 text-[#d4af37]" strokeWidth={1.5} />
              <h3 className="font-display mt-3 text-sm font-bold tracking-[0.1em]">
                No Custom Quests
              </h3>
              <p className="mx-auto mt-1.5 max-w-xs text-xs text-muted-foreground">
                Forge your own trials. Custom quests award 10–50 XP based on
                difficulty, boosted by your class.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => setDialog({ kind: "create" })}
              >
                <Plus className="size-4" aria-hidden="true" />
                Forge Quest
              </Button>
            </section>
          )}
        </>
      )}

      {dialog.kind !== "closed" && (
        <QuestDialogContent
          key={dialog.kind === "edit" ? dialog.quest._id : dialog.kind}
          mode={dialog}
          onClose={() => setDialog({ kind: "closed" })}
        />
      )}
    </div>
  );
}

export default function Quests() {
  return (
    <CharacterGate>
      <AppShell>
        <GameFeedbackProvider>
          <QuestsContent />
        </GameFeedbackProvider>
      </AppShell>
    </CharacterGate>
  );
}
