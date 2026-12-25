import type { TeamId } from "@/lib/game/types";
import type { BuzzerState } from "./buzzer";

/** Sends a buzzer command to the local server. Returns the new state, or null if it failed. */
async function send(body: object): Promise<BuzzerState | null> {
  try {
    const response = await fetch("/api/buzzer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    return response.ok ? ((await response.json()) as BuzzerState) : null;
  } catch {
    return null;
  }
}

export const buzzerApi = {
  open: () => send({ action: "open" }),
  close: () => send({ action: "close" }),
  buzz: (team: TeamId, name: string | null, deviceId: string) =>
    send({ action: "buzz", team, name, deviceId }),
};
