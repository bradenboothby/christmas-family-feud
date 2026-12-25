import type { GameState } from "@/lib/game/types";
import { isGameState } from "@/lib/game/validation";

const GAME_KEY = "merry-survey:game:v1";
const SOUND_KEY = "merry-survey:sound:v1";
const PLAYER_NAME_KEY = "merry-survey:player-name:v1";
const DEVICE_ID_KEY = "merry-survey:device-id:v1";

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

/** Buzzer phones: the player's name, remembered between visits. */
export function loadPlayerName(): string {
  return read(PLAYER_NAME_KEY) ?? "";
}

export function savePlayerName(name: string): void {
  write(PLAYER_NAME_KEY, name);
}

/** A random id for this phone, so it can tell its own buzz apart from a teammate's. */
export function loadDeviceId(): string {
  const saved = read(DEVICE_ID_KEY);
  if (saved) return saved;
  // Not crypto.randomUUID: it's unavailable on plain-http LAN addresses.
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  write(DEVICE_ID_KEY, id);
  return id;
}
