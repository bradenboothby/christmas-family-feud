import { formatSeconds, type BuzzerState } from "@/lib/buzzer/buzzer";
import { otherTeam } from "@/lib/game/rules";
import type { RoundState, Team, TeamId } from "@/lib/game/types";
import { TEAM_COLORS } from "./teamColors";

interface BuzzerBannerProps {
  buzzer: BuzzerState;
  round: RoundState;
  teams: Record<TeamId, Team>;
}

/**
 * Under the podiums during a face-off: "Buzzers open!", who rang in first and how fast,
 * whose turn it is to answer, and finally who won the face-off.
 */
export function BuzzerBanner({ buzzer, round, teams }: BuzzerBannerProps) {
  if (round.stage !== "faceoff") return null;
  const faceoff = round.faceoff ?? null;

  if (faceoff?.winner) {
    return (
      <TeamCard key={`won-${buzzer.session}`} team={faceoff.winner}>
        <span className="font-display text-2xl text-cream sm:text-3xl">
          {teams[faceoff.winner].name} won the face-off!
        </span>
        <span className="text-lg font-bold text-bulb-300">Play or pass?</span>
      </TeamCard>
    );
  }

  if (faceoff && faceoff.turn !== faceoff.first) {
    return (
      <TeamCard key={`turn-${buzzer.session}`} team={faceoff.turn}>
        <span className="text-3xl" aria-hidden>
          🎤
        </span>
        <span className="font-display text-2xl text-cream sm:text-3xl">
          {teams[faceoff.turn].name}, your answer!
        </span>
        <span className="text-sm font-bold text-cream/70">
          {faceoff.picks[otherTeam(faceoff.turn)] === null
            ? "Any answer on the board wins it"
            : "Beat their answer to win it"}
        </span>
      </TeamCard>
    );
  }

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
    <div className="flex flex-col items-center gap-1">
      <TeamCard key={buzzer.session} team={winner.team}>
        <span className="text-3xl" aria-hidden>
          🔔
        </span>
        <span className="font-display text-2xl text-cream sm:text-3xl">
          {teams[winner.team].name}
          {winner.name && <span className="text-bulb-300"> · {winner.name}</span>}
        </span>
        <span className="font-display rounded-lg bg-navy-950/60 px-3 py-0.5 text-xl text-bulb-300 tabular-nums">
          {formatSeconds(winner.afterMs)}
        </span>
      </TeamCard>
      {runnerUp && (
        <p className="text-sm font-bold text-cream/60">
          {teams[runnerUp.team].name} were {formatSeconds(runnerUp.afterMs - winner.afterMs)} behind
        </p>
      )}
    </div>
  );
}

function TeamCard({ team, children }: { team: TeamId; children: React.ReactNode }) {
  return (
    <div className="flex justify-center">
      <div
        className={`animate-pop-in flex flex-wrap items-center justify-center gap-x-4 gap-y-1 rounded-2xl bg-gradient-to-b px-6 py-2 ring-4 ring-bulb-400 ${TEAM_COLORS[team].podium} ${TEAM_COLORS[team].glow}`}
      >
        {children}
      </div>
    </div>
  );
}
