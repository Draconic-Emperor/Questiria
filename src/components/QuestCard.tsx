import { DifficultyBadge } from "@/components/ascension";
import { useGameFeedback } from "@/components/GameFeedback";
import { Button } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import type { Difficulty } from "@/lib/game-core";
import { cn } from "@/lib/utils";
import { useMutation } from "convex/react";
import { Check, Loader2, Pencil, Trash2, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export interface QuestCardData {
  _id: Id<"quests">;
  title: string;
  description: string;
  difficulty: Difficulty;
  isSystem: boolean;
  xpValue: number;
  completedToday: boolean;
}

interface QuestCardProps {
  quest: QuestCardData;
  onEdit?: (quest: QuestCardData) => void;
  onDelete?: (quest: QuestCardData) => void;
}

export function QuestCard({ quest, onEdit, onDelete }: QuestCardProps) {
  const { celebrate } = useGameFeedback();
  const completeQuest = useMutation(api.quests.completeQuest);
  const [isCompleting, setIsCompleting] = useState(false);

  const handleComplete = async () => {
    setIsCompleting(true);
    try {
      const result = await completeQuest({ questId: quest._id });
      celebrate(result);
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to complete quest.",
      );
      setIsCompleting(false);
    }
  };

  return (
    <article
      className={cn(
        "panel group relative overflow-hidden rounded-lg p-4 transition-opacity",
        quest.completedToday && "opacity-60",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3
              className={cn(
                "truncate text-sm font-semibold text-foreground",
                quest.completedToday && "line-through decoration-[#d4af37]/60",
              )}
            >
              {quest.title}
            </h3>
            {quest.isSystem && (
              <span className="shrink-0 rounded border border-[#38bdf8]/40 bg-[#38bdf8]/10 px-1.5 py-0.5 text-[10px] font-semibold tracking-wider text-[#38bdf8] uppercase">
                System
              </span>
            )}
          </div>
          {quest.description && (
            <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
              {quest.description}
            </p>
          )}
          <div className="mt-2 flex items-center gap-3">
            <DifficultyBadge difficulty={quest.difficulty} />
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#e8c95c]">
              <Zap className="size-3" aria-hidden="true" />
              {quest.xpValue} XP
            </span>
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-2">
          {quest.completedToday ? (
            <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1.5 text-xs font-semibold text-emerald-300">
              <Check className="size-3.5" aria-hidden="true" />
              Cleared
            </span>
          ) : (
            <Button
              type="button"
              size="sm"
              onClick={handleComplete}
              disabled={isCompleting}
              className="min-w-[92px]"
            >
              {isCompleting ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <>
                  <Check className="size-4" aria-hidden="true" />
                  Complete
                </>
              )}
            </Button>
          )}
          {!quest.isSystem && (onEdit || onDelete) && (
            <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 max-md:opacity-100">
              {onEdit && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onEdit(quest)}
                  aria-label={`Edit ${quest.title}`}
                >
                  <Pencil className="size-3.5" />
                </Button>
              )}
              {onDelete && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => onDelete(quest)}
                  aria-label={`Delete ${quest.title}`}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="size-3.5" />
                </Button>
              )}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
