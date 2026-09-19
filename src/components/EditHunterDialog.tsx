import {
  AvatarGlyph,
  ClassGlyph,
  avatarOptions,
  classOptions,
} from "@/components/ascension";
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
import { api } from "@/convex/_generated/api";
import { cn } from "@/lib/utils";
import { useMutation } from "convex/react";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

interface EditHunterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  character: {
    name: string;
    avatarId: string;
    classId: string;
  };
}

export function EditHunterDialog({
  open,
  onOpenChange,
  character,
}: EditHunterDialogProps) {
  const updateCharacter = useMutation(api.characters.updateCharacter);
  const [name, setName] = useState(character.name);
  const [avatarId, setAvatarId] = useState(character.avatarId);
  const [classId, setClassId] = useState(character.classId);
  const [isSaving, setIsSaving] = useState(false);

  // Re-sync local state with the character whenever the dialog opens.
  useEffect(() => {
    if (open) {
      setName(character.name);
      setAvatarId(character.avatarId);
      setClassId(character.classId);
      setIsSaving(false);
    }
  }, [open, character.name, character.avatarId, character.classId]);

  const nameError =
    name.trim().length === 0
      ? "Name is required."
      : name.trim().length < 2
        ? "Name must be at least 2 characters."
        : name.trim().length > 24
          ? "Name must be 24 characters or fewer."
          : null;

  const dirty =
    name.trim() !== character.name ||
    avatarId !== character.avatarId ||
    classId !== character.classId;

  const handleSave = async () => {
    if (nameError || !dirty) return;
    setIsSaving(true);
    try {
      await updateCharacter({
        name: name.trim(),
        avatarId,
        classId,
      });
      toast.success("Hunter record updated.");
      onOpenChange(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to update.");
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="panel max-h-[85vh] max-w-md overflow-y-auto rounded-xl">
        <DialogHeader>
          <DialogTitle className="font-display tracking-[0.08em]">
            Edit Hunter
          </DialogTitle>
          <DialogDescription>
            Refine your identity. Class perks apply to quests completed from
            now on.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="edit-name">Name</Label>
            <Input
              id="edit-name"
              value={name}
              maxLength={24}
              onChange={(e) => setName(e.target.value)}
              aria-invalid={nameError !== null}
              disabled={isSaving}
            />
            {nameError ? (
              <p className="text-xs text-[#f0705f]" role="alert">
                {nameError}
              </p>
            ) : null}
          </div>

          <fieldset>
            <legend className="text-sm font-medium text-foreground">
              Avatar Sigil
            </legend>
            <div className="mt-2 grid grid-cols-4 gap-2">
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
                      "flex flex-col items-center gap-1 rounded-lg border p-1.5 transition-all outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                      selected
                        ? "border-[#d4af37] bg-[#d4af37]/10"
                        : "border-border hover:border-[#d4af37]/50",
                    )}
                  >
                    <AvatarGlyph avatarId={avatar.id} size="sm" />
                    <span className="text-[9px] text-muted-foreground">
                      {avatar.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-medium text-foreground">Class</legend>
            <div className="mt-2 grid grid-cols-1 gap-2">
              {classOptions().map((cls) => {
                const selected = classId === cls.id;
                return (
                  <button
                    key={cls.id}
                    type="button"
                    onClick={() => setClassId(cls.id)}
                    aria-pressed={selected}
                    className={cn(
                      "flex items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                      selected
                        ? "border-[#d4af37] bg-[#d4af37]/10"
                        : "border-border hover:border-[#d4af37]/50",
                    )}
                  >
                    <ClassGlyph classId={cls.id} iconClassName="size-4" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-foreground">
                        {cls.name}
                      </span>
                      <span className="block truncate text-[11px] text-muted-foreground">
                        {cls.perk}
                      </span>
                    </span>
                    {selected && (
                      <span className="shrink-0 rounded border border-[#d4af37]/50 bg-[#d4af37]/15 px-1.5 py-0.5 text-[9px] font-semibold tracking-wider text-[#e8c95c] uppercase">
                        Current
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving || !dirty || nameError !== null}>
            {isSaving ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              "Save Changes"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
