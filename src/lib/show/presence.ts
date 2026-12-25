import type { GameState, TeamId } from "@/lib/game/types";

/** The four screens a game needs: the host's controls, the TV, and a buzzer per team. */
export type ShowComponent = "host" | "tv" | TeamId;
export const SHOW_COMPONENTS: readonly ShowComponent[] = ["host", "tv", "a", "b"];

/** Who is connected to the show stream right now. */
export interface Connections {
  host: number;
  tv: number;
  /** Buzzer phones per team. */
  buzzers: Record<TeamId, number>;
}

export const NO_CONNECTIONS: Connections = { host: 0, tv: 0, buzzers: { a: 0, b: 0 } };

export interface PauseState {
  paused: boolean;
  /** Screens that aren't connected, whether or not that pauses the game. */
  missing: ShowComponent[];
}

export function missingComponents(connections: Connections): ShowComponent[] {
  return SHOW_COMPONENTS.filter((component) => {
    if (component === "host" || component === "tv") return connections[component] === 0;
    return connections.buzzers[component] === 0;
  });
}

/**
 * The game pauses during play (rounds and the lightning round) while any screen is missing,
 * unless the host chose to carry on without it. The host itself can never be skipped.
 */
export function pauseStateOf(
  game: GameState | null,
  connections: Connections,
  continueWithoutMissing: boolean,
): PauseState {
  const missing = missingComponents(connections);
  const playing = game?.phase === "round" || game?.phase === "lightning";
  const blocking = continueWithoutMissing ? missing.filter((c) => c === "host") : missing;
  return { paused: playing && blocking.length > 0, missing };
}

type TeamNames = Partial<Record<TeamId, { name: string }>> | null | undefined;

/** "TV screen", "The Reindeer buzzer"… `teams` supplies the family names when known. */
export function componentLabel(component: ShowComponent, teams: TeamNames): string {
  switch (component) {
    case "host":
      return "Host controls";
    case "tv":
      return "TV screen";
    default: {
      const name = teams?.[component]?.name;
      return `${name ?? (component === "a" ? "Team 1" : "Team 2")} buzzer`;
    }
  }
}

/** "TV screen and The Reindeer buzzer" */
export function describeMissing(missing: ShowComponent[], teams: TeamNames): string {
  const labels = missing.map((component) => componentLabel(component, teams));
  if (labels.length <= 1) return labels.join("");
  return `${labels.slice(0, -1).join(", ")} and ${labels.at(-1)}`;
}
