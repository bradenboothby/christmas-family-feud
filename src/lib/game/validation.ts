import type { GameState } from "./types";

/** Shape check for game state that comes from storage or over the network. */
export function isGameState(value: unknown): value is GameState {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<GameState>;
  return (
    typeof candidate.phase === "string" &&
    typeof candidate.teams === "object" &&
    Array.isArray(candidate.surveys) &&
    typeof candidate.settings === "object"
  );
}
