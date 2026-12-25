"use client";

import { useEffect, useRef } from "react";
import { sounds } from "@/lib/sound";
import type { GameState, LightningEntry } from "@/lib/game/types";

const FANFARE_DELAY_MS = 600;

const countRevealed = (revealed: boolean[]) => revealed.filter(Boolean).length;

/** Lightning entries that are revealed in `state` but weren't in `previous`. */
function newlyRevealedLightning(previous: GameState, state: GameState): LightningEntry[] {
  const before = previous.lightning?.entries.flat() ?? [];
  const after = state.lightning?.entries.flat() ?? [];
  return after.filter(
    (entry, i): entry is LightningEntry => !!entry?.revealed && !before[i]?.revealed,
  );
}

/**
 * Plays sound effects by comparing each new game state with the previous one,
 * which keeps the reducer pure and works the same for clicks and keyboard shortcuts.
 */
export function useGameSounds(state: GameState, enabled: boolean) {
  const previousRef = useRef(state);

  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = state;
    if (!enabled || previous === state) return;

    const round = state.round;
    const prevRound = previous.round;
    const sameRound = round && prevRound && round.index === prevRound.index;

    if (sameRound) {
      if (countRevealed(round.revealed) > countRevealed(prevRound.revealed)) sounds.reveal();
      if ((round.strikeFlash?.id ?? 0) > (prevRound.strikeFlash?.id ?? 0)) sounds.strike();
      if (round.winner && !prevRound.winner) setTimeout(sounds.fanfare, FANFARE_DELAY_MS);
    }

    for (const entry of newlyRevealedLightning(previous, state)) {
      if (entry.points > 0) sounds.reveal();
      else sounds.strike();
    }
  }, [state, enabled]);
}
