import { useCharacter } from "@/hooks/use-character";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Navigate } from "react-router";

export function CharacterGate({ children }: { children: ReactNode }) {
  const { isLoading, character } = useCharacter();

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-6 animate-spin text-[#d4af37]" />
          <p className="font-display text-xs tracking-[0.3em] text-muted-foreground uppercase">
            Connecting to the System
          </p>
        </div>
      </main>
    );
  }

  if (character === null) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
}
