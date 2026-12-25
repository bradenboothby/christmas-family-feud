import type { ShowState } from "./types";

/**
 * In-memory relay for the show, living in the local Next.js server process.
 * The host publishes the latest state; every open TV (and answer sheet) gets it.
 */

export type ViewerRole = "tv" | "viewer";
type Listener = (state: ShowState) => void;

interface Store {
  state: ShowState | null;
  listeners: Map<Listener, ViewerRole>;
}

// Kept on globalThis so dev-server hot reloads don't drop connected screens.
const globalWithStore = globalThis as typeof globalThis & { __merrySurveyShow?: Store };
const store = (globalWithStore.__merrySurveyShow ??= { state: null, listeners: new Map() });

export function currentShow(): ShowState | null {
  return store.state;
}

/** Stores the new state, sends it to every viewer and returns how many TVs are watching. */
export function publishShow(state: ShowState): number {
  store.state = state;
  store.listeners.forEach((_, listener) => listener(state));
  return countTvScreens();
}

export function subscribeToShow(listener: Listener, role: ViewerRole): () => void {
  store.listeners.set(listener, role);
  return () => store.listeners.delete(listener);
}

function countTvScreens(): number {
  return [...store.listeners.values()].filter((role) => role === "tv").length;
}
