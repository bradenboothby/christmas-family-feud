import { gameReducer, initialGameState } from "./reducer";
import type { GameAction, GameState } from "./types";

const MAX_HISTORY = 100;

export interface GameHistory {
  past: GameState[];
  present: GameState;
  /** False until any saved game has been loaded from storage on the client. */
  hydrated: boolean;
}

export type HistoryAction =
  GameAction | { type: "UNDO" } | { type: "HYDRATE"; state: GameState | null };

export const initialHistory: GameHistory = {
  past: [],
  present: initialGameState,
  hydrated: false,
};

/** Wraps the game reducer so the host can undo mis-clicks. */
export function historyReducer(history: GameHistory, action: HistoryAction): GameHistory {
  switch (action.type) {
    case "UNDO": {
      const previous = history.past.at(-1);
      return previous
        ? { ...history, past: history.past.slice(0, -1), present: previous }
        : history;
    }
    case "HYDRATE":
      return { past: [], present: action.state ?? history.present, hydrated: true };
    default: {
      const next = gameReducer(history.present, action);
      if (next === history.present) return history;
      return {
        ...history,
        past: [...history.past, history.present].slice(-MAX_HISTORY),
        present: next,
      };
    }
  }
}
