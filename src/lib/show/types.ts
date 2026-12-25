import { isGameState } from "@/lib/game/validation";
import type { GameState } from "@/lib/game/types";
import type { TimerState } from "./timer";

/**
 * Everything the TV screen needs to draw, sent from the host page through the local
 * server. The game itself plus a few presentation settings the host controls.
 */
export interface ShowState {
  game: GameState;
  /** Whether the TV plays sound effects. */
  soundEnabled: boolean;
  /** Lightning round: whether Player 1's answers are visible while Player 2 plays. */
  showPlayerOne: boolean;
  /** Lightning round clock for the active player, or null outside the lightning round. */
  timer: TimerState | null;
}

/** What the server answers when the host publishes. */
export interface PublishResult {
  tvScreens: number;
  /** The server's clock (epoch ms). Timers use it so every device counts down alike. */
  serverTime: number;
}

/** One message on the show stream. */
export interface ShowMessage {
  show: ShowState;
  /** The server's clock when the message was sent (epoch ms). */
  serverTime: number;
}

export function isShowState(value: unknown): value is ShowState {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<ShowState>;
  return (
    isGameState(candidate.game) &&
    typeof candidate.soundEnabled === "boolean" &&
    typeof candidate.showPlayerOne === "boolean" &&
    (candidate.timer === null || typeof candidate.timer === "object")
  );
}
