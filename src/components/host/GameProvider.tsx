"use client";

import { createContext, use, useCallback, useEffect, useMemo, useReducer, useState } from "react";
import { useShowPublisher } from "@/hooks/useShowPublisher";
import { useSoundPreference } from "@/hooks/useSoundPreference";
import { historyReducer, initialHistory } from "@/lib/game/history";
import { LIGHTNING_SECONDS } from "@/lib/game/rules";
import type { GameAction, GameState, LightningPlayer } from "@/lib/game/types";
import { createTimer, pauseTimer, resetTimer, startTimer, type TimerState } from "@/lib/show/timer";
import type { ShowState } from "@/lib/show/types";
import { loadGame, saveGame } from "@/lib/storage";

interface TimerControls {
  start: () => void;
  pause: () => void;
  reset: () => void;
}

interface GameContextValue {
  state: GameState;
  dispatch: (action: GameAction) => void;
  hydrated: boolean;
  canUndo: boolean;
  undo: () => void;
  /** Sound effects play on the TV screen. */
  soundEnabled: boolean;
  toggleSound: () => void;
  showPlayerOne: boolean;
  setShowPlayerOne: (show: boolean) => void;
  timer: TimerState | null;
  timerControls: TimerControls;
  /** Add to `Date.now()` to get the server clock that timers run on. */
  clockOffsetMs: number;
  /** Number of TV screens following the game. */
  tvScreens: number;
}

/** The lightning clock, tagged with the player it belongs to. */
interface PlayerTimer extends TimerState {
  player: LightningPlayer;
}

const GameContext = createContext<GameContextValue | null>(null);

/**
 * Host-side state: the game (with undo and local persistence) plus the presentation
 * settings the TV needs. Everything is published to the TV through the local server.
 */
export function GameProvider({ children }: { children: React.ReactNode }) {
  const [history, dispatchHistory] = useReducer(historyReducer, initialHistory);
  const { present, hydrated, past } = history;
  const sound = useSoundPreference();
  const [showPlayerOne, setShowPlayerOne] = useState(false);
  const [storedTimer, setStoredTimer] = useState<PlayerTimer | null>(null);

  useEffect(() => {
    dispatchHistory({ type: "HYDRATE", state: loadGame() });
  }, []);

  useEffect(() => {
    if (hydrated) saveGame(present);
  }, [present, hydrated]);

  // Each lightning player gets a fresh clock; derive it rather than syncing in an effect.
  const activePlayer = present.phase === "lightning" ? present.lightning?.activePlayer : undefined;
  const timer = useMemo<PlayerTimer | null>(() => {
    if (activePlayer === undefined) return null;
    if (storedTimer?.player === activePlayer) return storedTimer;
    return { ...createTimer(LIGHTNING_SECONDS[activePlayer]), player: activePlayer };
  }, [activePlayer, storedTimer]);

  const show = useMemo<ShowState | null>(
    () =>
      hydrated
        ? { game: present, soundEnabled: sound.enabled, showPlayerOne, timer: timerData(timer) }
        : null,
    [hydrated, present, sound.enabled, showPlayerOne, timer],
  );
  const { tvScreens, clockOffsetMs } = useShowPublisher(show);

  const timerControls = useMemo<TimerControls>(() => {
    const update = (change: (current: TimerState) => TimerState) => {
      if (timer) setStoredTimer({ ...change(timer), player: timer.player });
    };
    return {
      start: () => update((current) => startTimer(current, Date.now() + clockOffsetMs)),
      pause: () => update((current) => pauseTimer(current, Date.now() + clockOffsetMs)),
      reset: () => update(resetTimer),
    };
  }, [timer, clockOffsetMs]);

  const undo = useCallback(() => dispatchHistory({ type: "UNDO" }), []);

  const dispatch = useCallback((action: GameAction) => {
    // A new game starts with fresh TV settings.
    if (action.type === "START_GAME" || action.type === "RESET") {
      setStoredTimer(null);
      setShowPlayerOne(false);
    }
    dispatchHistory(action);
  }, []);

  const value = useMemo<GameContextValue>(
    () => ({
      state: present,
      dispatch,
      hydrated,
      canUndo: past.length > 0,
      undo,
      soundEnabled: sound.enabled,
      toggleSound: sound.toggle,
      showPlayerOne,
      setShowPlayerOne,
      timer,
      timerControls,
      clockOffsetMs,
      tvScreens,
    }),
    [
      present,
      dispatch,
      hydrated,
      past.length,
      undo,
      sound.enabled,
      sound.toggle,
      showPlayerOne,
      timer,
      timerControls,
      clockOffsetMs,
      tvScreens,
    ],
  );

  return <GameContext value={value}>{children}</GameContext>;
}

function timerData(timer: PlayerTimer | null): TimerState | null {
  if (!timer) return null;
  const { seconds, elapsedMs, runningSince } = timer;
  return { seconds, elapsedMs, runningSince };
}

export function useGame(): GameContextValue {
  const context = use(GameContext);
  if (!context) throw new Error("useGame must be used inside <GameProvider>");
  return context;
}
