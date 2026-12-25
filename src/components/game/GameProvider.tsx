"use client";

import { createContext, use, useCallback, useEffect, useMemo, useReducer } from "react";
import { useGameSounds } from "@/hooks/useGameSounds";
import { useSoundPreference } from "@/hooks/useSoundPreference";
import { historyReducer, initialHistory } from "@/lib/game/history";
import type { GameAction, GameState } from "@/lib/game/types";
import { loadGame, saveGame } from "@/lib/storage";

interface GameContextValue {
  state: GameState;
  dispatch: (action: GameAction) => void;
  hydrated: boolean;
  canUndo: boolean;
  undo: () => void;
  soundEnabled: boolean;
  toggleSound: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [history, dispatchHistory] = useReducer(historyReducer, initialHistory);
  const sound = useSoundPreference();
  const { present, hydrated, past } = history;

  useEffect(() => {
    dispatchHistory({ type: "HYDRATE", state: loadGame() });
  }, []);

  useEffect(() => {
    if (hydrated) saveGame(present);
  }, [present, hydrated]);

  useGameSounds(present, sound.enabled);

  const undo = useCallback(() => dispatchHistory({ type: "UNDO" }), []);

  const value = useMemo<GameContextValue>(
    () => ({
      state: present,
      dispatch: dispatchHistory,
      hydrated,
      canUndo: past.length > 0,
      undo,
      soundEnabled: sound.enabled,
      toggleSound: sound.toggle,
    }),
    [present, hydrated, past.length, undo, sound.enabled, sound.toggle],
  );

  return <GameContext value={value}>{children}</GameContext>;
}

export function useGame(): GameContextValue {
  const context = use(GameContext);
  if (!context) throw new Error("useGame must be used inside <GameProvider>");
  return context;
}
