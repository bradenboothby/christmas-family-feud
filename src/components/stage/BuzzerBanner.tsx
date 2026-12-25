import { formatSeconds, type BuzzerState } from "@/lib/buzzer/buzzer";
import type { RoundState, Team, TeamId } from "@/lib/game/types";
import { TEAM_COLORS } from "./teamColors";

interface BuzzerBannerProps {
  buzzer: BuzzerState;
  round: RoundState;
  teams: Record<TeamId, Team>;
}

/**
 * Under the podiums during the face-off: "Buzzers open!", then who rang in first and how
 * fast. Once that family takes the board, its podium shows "Playing" instead.
 */
export function BuzzerBanner({ buzzer, round, teams }: BuzzerBannerProps) {
  if (round.stage !== "faceoff") return null;

  if (buzzer.status === "open") {
    return (
      <div className="flex justify-center">
        <p className="font-display animate-twinkle rounded-full bg-bulb-400 px-6 py-2 text-xl tracking-widest text-navy-950 shadow-[0_0_30px_rgb(255_207_74/0.6)]">
          🔔 Buzzers open!
        </p>
      </div>
    );
  }

  const [winner, runnerUp] = buzzer.status === "locked" ? buzzer.buzzes : [];
  if (!winner) return null;

  return (
    <div key={buzzer.session} className="animate-pop-in flex flex-col items-center gap-1">
      <div
        className={`flex items-center gap-4 rounded-2xl bg-gradient-to-b px-6 py-2 ring-4 ring-bulb-400 ${TEAM_COLORS[winner.team].podium} ${TEAM_COLORS[winner.team].glow}`}
      >
        <span className="text-3xl" aria-hidden>
          🔔
        </span>
        <span className="font-display text-2xl text-cream sm:text-3xl">
          {teams[winner.team].name}
        </span>
        <span className="font-display rounded-lg bg-navy-950/60 px-3 py-0.5 text-xl text-bulb-300 tabular-nums">
          {formatSeconds(winner.afterMs)}
        </span>
      </div>
      {runnerUp && (
        <p className="text-sm font-bold text-cream/60">
          {teams[runnerUp.team].name} were {formatSeconds(runnerUp.afterMs - winner.afterMs)} behind
        </p>
      )}
    </div>
  );
}
