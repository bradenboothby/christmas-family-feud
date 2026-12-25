import type { GameState } from "@/lib/game/types";
import { isGameState } from "@/lib/game/validation";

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

export function loadGame(): GameState | null {
  const raw = read(GAME_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isGameState(parsed) ? parsed : null;
  } catch {
    return null;
  }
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
