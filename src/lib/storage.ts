import type { GameState } from "@/lib/game/types";

const GAME_KEY = "merry-survey:game:v1";
const SOUND_KEY = "merry-survey:sound:v1";

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage can be unavailable (private mode, quota); the game still works without it.
  }
}

function isGameState(value: unknown): value is GameState {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<GameState>;
  return (
    typeof candidate.phase === "string" &&
    typeof candidate.teams === "object" &&
    Array.isArray(candidate.surveys) &&
    typeof candidate.settings === "object"
  );
}

/** Raw saved game JSON. A stable string, so it works as a `useSyncExternalStore` snapshot. */
export function readSavedGameJson(): string | null {
  return read(GAME_KEY);
}

export function parseSavedGame(raw: string | null): GameState | null {
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isGameState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function loadGame(): GameState | null {
  return parseSavedGame(readSavedGameJson());
}

/** Notifies when another tab (e.g. the game screen) saves the game. */
export function subscribeToSavedGame(onChange: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === GAME_KEY || event.key === null) onChange();
  };
  window.addEventListener("storage", handleStorage);
  return () => window.removeEventListener("storage", handleStorage);
}

export function saveGame(state: GameState): void {
  write(GAME_KEY, JSON.stringify(state));
}

export function loadSoundEnabled(): boolean {
  return read(SOUND_KEY) !== "off";
}

export function saveSoundEnabled(enabled: boolean): void {
  write(SOUND_KEY, enabled ? "on" : "off");
}
