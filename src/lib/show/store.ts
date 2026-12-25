import {
  closeBuzzers,
  initialBuzzer,
  openBuzzers,
  recordBuzz,
  type BuzzerMachine,
  type BuzzerState,
  type BuzzInput,
} from "@/lib/buzzer/buzzer";
import type { TeamId } from "@/lib/game/types";
import { NO_CONNECTIONS, pauseStateOf, type Connections, type PauseState } from "./presence";
import type { ShowState } from "./types";

/**
 * In-memory relay for the show, living in the local Next.js server process.
 * The host publishes the game; phones buzz in; every connected screen hears about it.
 */

export type Viewer = { role: "host" | "tv" | "viewer" } | { role: "buzzer"; team: TeamId };

export interface Snapshot {
  show: ShowState | null;
  buzzer: BuzzerState;
  connections: Connections;
  pause: PauseState;
}

type Listener = (snapshot: Snapshot) => void;

/**
 * A screen that dropped still counts as connected this long, so a Wi-Fi blip or a
 * phone waking up (EventSource reconnects at once) doesn't pause the game.
 */
const RECONNECT_GRACE_MS = 2_500;

interface Store {
  show: ShowState | null;
  /** The last published show as JSON, to skip re-broadcasting identical heartbeats. */
  showJson: string | null;
  buzzer: BuzzerMachine;
  listeners: Map<Listener, Viewer>;
  /** Screens that recently disconnected, still counted until their grace period ends. */
  departing: Set<Viewer>;
}

// Kept on globalThis so dev-server hot reloads don't drop connected screens.
const globalWithStore = globalThis as typeof globalThis & { __merrySurveyShow?: Store };
const store: Store = (globalWithStore.__merrySurveyShow ??= {
  show: null,
  showJson: null,
  buzzer: initialBuzzer,
  listeners: new Map(),
  departing: new Set(),
});
// A store created by an older version of this file may lack newer fields.
store.buzzer ??= initialBuzzer;
store.showJson ??= null;
store.departing ??= new Set();

/** Test helper: forget everything. */
export function resetStoreForTests(): void {
  store.show = null;
  store.showJson = null;
  store.buzzer = initialBuzzer;
  store.listeners.clear();
  store.departing.clear();
}

export function snapshot(): Snapshot {
  const connections = countConnections();
  const pause = pauseStateOf(
    store.show?.game ?? null,
    connections,
    store.show?.continueWithoutMissing ?? false,
  );
  return { show: store.show, buzzer: store.buzzer.state, connections, pause };
}

export function publishShow(show: ShowState): void {
  const json = JSON.stringify(show);
  if (json === store.showJson) return;

  // Buzzers are for face-offs: a new round, or a family taking the board, ends the session.
  if (stageKey(show) !== (store.show && stageKey(store.show))) {
    store.buzzer = closeBuzzers(store.buzzer);
  }
  store.show = show;
  store.showJson = json;
  broadcast();
}

export type BuzzerCommand =
  { action: "open" } | { action: "close" } | ({ action: "buzz" } & BuzzInput);

export function runBuzzerCommand(command: BuzzerCommand, now: number): BuzzerState {
  const before = store.buzzer;
  const paused = snapshot().pause.paused;
  const game = store.show?.game;
  const inFaceoff = game?.phase === "round" && game.round?.stage === "faceoff";

  switch (command.action) {
    case "open":
      if (!paused && inFaceoff) store.buzzer = openBuzzers(before, now);
      break;
    case "close":
      store.buzzer = closeBuzzers(before);
      break;
    case "buzz": {
      const { team, name, deviceId } = command;
      if (!paused) store.buzzer = recordBuzz(before, { team, name, deviceId }, now);
      break;
    }
  }
  if (store.buzzer !== before) broadcast();
  return store.buzzer.state;
}

export function subscribe(listener: Listener, viewer: Viewer): () => void {
  store.listeners.set(listener, viewer);
  broadcast(); // everyone hears the new connection count
  return () => {
    if (!store.listeners.delete(listener)) return;
    store.departing.add(viewer);
    setTimeout(() => {
      store.departing.delete(viewer);
      broadcast();
    }, RECONNECT_GRACE_MS);
  };
}

function broadcast(): void {
  let current = snapshot();
  // Nobody may buzz in while the game is paused: an open session would be unfair.
  if (current.pause.paused && store.buzzer.state.status === "open") {
    store.buzzer = closeBuzzers(store.buzzer);
    current = snapshot();
  }
  store.listeners.forEach((_, listener) => listener(current));
}

function countConnections(): Connections {
  const connections: Connections = { ...NO_CONNECTIONS, buzzers: { ...NO_CONNECTIONS.buzzers } };
  for (const viewer of [...store.listeners.values(), ...store.departing]) {
    if (viewer.role === "host" || viewer.role === "tv") connections[viewer.role]++;
    if (viewer.role === "buzzer") connections.buzzers[viewer.team]++;
  }
  return connections;
}

function stageKey(show: ShowState): string {
  const { phase, round } = show.game;
  return phase === "round" ? `round:${round?.index}:${round?.stage}` : phase;
}
