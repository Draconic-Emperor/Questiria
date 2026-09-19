import { api } from "@/convex/_generated/api";
import { useConvexAuth, useQuery } from "convex/react";

export function useCharacter() {
  const { isAuthenticated } = useConvexAuth();
  const character = useQuery(
    api.characters.getMyCharacter,
    isAuthenticated ? {} : "skip",
  );

  return {
    isLoading: isAuthenticated && character === undefined,
    character: character ?? null,
  };
}
