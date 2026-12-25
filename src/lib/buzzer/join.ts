import type { TeamId } from "@/lib/game/types";

/** Where each team's phones go to buzz in. */
export const BUZZER_PATHS: Record<TeamId, string> = { a: "/t1", b: "/t2" };

export interface JoinInfo {
  teams: Record<TeamId, { url: string; qrSvg: string }>;
}
