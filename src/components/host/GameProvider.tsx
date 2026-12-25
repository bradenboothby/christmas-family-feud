"use client";

import {
  createContext,
  use,
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { useShowPublisher } from "@/hooks/useShowPublisher";
import { useStageStream } from "@/hooks/useShowStream";
import { useSoundPreference } from "@/hooks/useSoundPreference";
import { historyReducer, initialHistory } from "@/lib/game/history";
import { LIGHTNING_SECONDS } from "@/lib/game/rules";
import type { GameAction, GameState, LightningPlayer } from "@/lib/game/types";
import type { BuzzerState } from "@/lib/buzzer/buzzer";
import { buzzerApi } from "@/lib/buzzer/client";
import { NO_CONNECTIONS, type Connections, type PauseState } from "@/lib/show/presence";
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
  /** Lightning round: call with true when the host starts typing an answer, false when done. */
  setTyping: (typing: boolean) => void;
  /** The clock is stopped because the host is typing. */
  heldForTyping: boolean;
  /** Add to `Date.now()` to get the server clock that timers run on. */
  clockOffsetMs: number;
  /** Whether the TV shows the QR codes for the team buzzers (it always does before a game). */
  showJoinCodes: boolean;
  setShowJoinCodes: (show: boolean) => void;
  /** Live buzzer session, decided by the server. */
  buzzer: BuzzerState;
  /** Who's connected: the host, TV screens and buzzer phones. */
  connections: Connections;
  /** Play pauses while a screen is missing, as decided by the server. */
  pause: PauseState;
  /** Keep playing without the missing screens (until they're all back). */
  continueWithoutMissing: () => void;
  /** False while this page can't reach the local server. */
  serverConnected: boolean;
}

const NO_BUZZER: BuzzerState = { status: "closed", session: 0, buzzes: [] };
const NOT_PAUSED: PauseState = { paused: false, missing: [] };

/** The lightning clock, tagged with the player it belongs to. */
interface PlayerTimer extends TimerState {
  player: LightningPlayer;
}

const GameContext = createContext<GameContextValue | null>(null);

/**
 * Host-side state: the game (with undo and local persistence) plus the presentation
 * settings the TV needs. The game is published to the local server; buzzer and
 * connection updates come back on the show stream.
 */
export function GameProvider({ children }: { children: React.ReactNode }) {
  const [history, dispatchHistory] = useReducer(historyReducer, initialHistory);
  const { present, hydrated, past } = history;
  const sound = useSoundPreference();
  const [showPlayerOne, setShowPlayerOne] = useState(false);
  const [showJoinCodes, setShowJoinCodes] = useState(false);
  const [storedTimer, setStoredTimer] = useState<PlayerTimer | null>(null);
  const stream = useStageStream("host");
  const { clockOffsetMs } = stream;
  const buzzer = stream.message?.buzzer ?? NO_BUZZER;
  const connections = stream.message?.connections ?? NO_CONNECTIONS;
  const serverConnected = stream.connected;
  // Without the server nobody can see or buzz, so treat it as paused too.
  const streamPause = stream.message?.pause ?? NOT_PAUSED;
  const pause = useMemo<PauseState>(
    () => (serverConnected ? streamPause : { paused: true, missing: ["host"] }),
    [serverConnected, streamPause],
  );

  // "Continue without them" lasts until every screen is back, then pausing applies again.
  const [carryOn, setCarryOn] = useState(false);
  const everyoneHere = stream.message !== null && pause.missing.length === 0;
  if (carryOn && everyoneHere) setCarryOn(false);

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
        ? {
            game: present,
            soundEnabled: sound.enabled,
            showPlayerOne,
            timer: timerData(timer),
            showJoinCodes,
            continueWithoutMissing: carryOn,
          }
        : null,
    [hydrated, present, sound.enabled, showPlayerOne, timer, showJoinCodes, carryOn],
  );
  useShowPublisher(show);

  // Lightning round: the clock stops while the host types an answer, so typing on an
  // iPad doesn't eat into the player's time. It restarts when the answer is recorded.
  const [typingHoldFor, setTypingHoldFor] = useState<LightningPlayer | null>(null);

  const timerControls = useMemo<TimerControls>(() => {
    const update = (change: (current: TimerState) => TimerState) => {
      if (timer) setStoredTimer({ ...change(timer), player: timer.player });
    };
    return {
      start: () => {
        if (pause.paused) return;
        setTypingHoldFor(null);
        update((current) => startTimer(current, Date.now() + clockOffsetMs));
      },
      pause: () => update((current) => pauseTimer(current, Date.now() + clockOffsetMs)),
      reset: () => {
        setTypingHoldFor(null);
        update(resetTimer);
      },
    };
  }, [timer, clockOffsetMs, pause.paused]);

  const heldForTyping = timer !== null && typingHoldFor === timer.player;
  const setTyping = useCallback(
    (typing: boolean) => {
      if (!timer) return;
      if (typing && timer.runningSince !== null) {
        timerControls.pause();
        setTypingHoldFor(timer.player);
      } else if (!typing && heldForTyping) {
        timerControls.start(); // also clears the hold
      }
    },
    [timer, timerControls, heldForTyping],
  );

  // A buzz-in starts the face-off: the family that rang in first answers first.
  const lockedSession = buzzer.status === "locked" ? buzzer.session : null;
  const firstToBuzz = buzzer.buzzes[0]?.team ?? null;
  const handledBuzz = useRef<number | null>(null);
  useEffect(() => {
    if (lockedSession === null || !firstToBuzz || handledBuzz.current === lockedSession) return;
    handledBuzz.current = lockedSession;
    dispatchHistory({ type: "FACEOFF_BUZZ", team: firstToBuzz });
  }, [lockedSession, firstToBuzz]);

  // Both families missed: clear the buzzers so the host can open them again.
  const round = present.phase === "round" ? present.round : null;
  const faceoffRunning = round?.stage === "faceoff" && !!round.faceoff;
  const wasFaceoffRunning = useRef(faceoffRunning);
  useEffect(() => {
    const stillInFaceoff = round?.stage === "faceoff";
    if (wasFaceoffRunning.current && !faceoffRunning && stillInFaceoff) void buzzerApi.close();
    wasFaceoffRunning.current = faceoffRunning;
  }, [faceoffRunning, round?.stage]);

  // The lightning clock stops while the game is paused.
  const timerRunning = timer?.runningSince != null;
  useEffect(() => {
    if (pause.paused && timerRunning) timerControls.pause();
  }, [pause.paused, timerRunning, timerControls]);

  const continueWithoutMissing = useCallback(() => setCarryOn(true), []);

  const undo = useCallback(() => dispatchHistory({ type: "UNDO" }), []);

  const dispatch = useCallback((action: GameAction) => {
    // A new game starts with fresh TV settings.
    if (action.type === "START_GAME" || action.type === "RESET") {
      setStoredTimer(null);
      setShowPlayerOne(false);
      setShowJoinCodes(false);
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
      setTyping,
      heldForTyping,
      clockOffsetMs,
      showJoinCodes,
      setShowJoinCodes,
      buzzer,
      connections,
      pause,
      continueWithoutMissing,
      serverConnected,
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
      setTyping,
      heldForTyping,
      clockOffsetMs,
      showJoinCodes,
      buzzer,
      connections,
      pause,
      continueWithoutMissing,
      serverConnected,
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
