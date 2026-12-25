"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { GameState } from "@/lib/game/types";
import { parseSavedGame, readSavedGameJson, subscribeToSavedGame } from "@/lib/storage";

/**
 * The game saved on this device, read-only. Stays in sync when the game is
 * played in another tab, so a host sheet open in a second window follows along.
 */
export function useSavedGame(): GameState | null {
  const raw = useSyncExternalStore(subscribeToSavedGame, readSavedGameJson, () => null);
  return useMemo(() => parseSavedGame(raw), [raw]);
}
