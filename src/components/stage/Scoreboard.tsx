import { TEAM_COLORS } from "./teamColors";
import { otherTeam } from "@/lib/game/rules";
import type { RoundState, Team, TeamId } from "@/lib/game/types";

interface ScoreboardProps {
  teams: Record<TeamId, Team>;
  round: RoundState;
}

function statusFor(team: TeamId, round: RoundState): string | null {
  if (round.winner) return round.winner === team ? `+${round.bank}` : null;
  const faceoff = round.stage === "faceoff" ? round.faceoff : null;
  if (faceoff?.winner) return faceoff.winner === team ? "Won face-off!" : null;
  if (faceoff) return faceoff.turn === team ? "Answering" : null;
  if (!round.controllingTeam) return null;
  if (round.stage === "steal") {
    return otherTeam(round.controllingTeam) === team ? "Stealing!" : null;
  }
  return round.controllingTeam === team ? "Playing" : null;
}

export function Scoreboard({ teams, round }: ScoreboardProps) {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-3 sm:gap-6">
      <Podium team="a" name={teams.a.name} score={teams.a.score} status={statusFor("a", round)} />
      <div className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-b from-bulb-300 to-bulb-500 px-5 py-2 text-navy-950 shadow-[inset_0_2px_0_rgb(255_255_255/0.6),0_0_30px_rgb(255_207_74/0.35)] ring-2 ring-bulb-300 sm:px-8">
        <span className="text-xs font-extrabold tracking-[0.3em] uppercase">Bank</span>
        <span className="font-display text-4xl tabular-nums sm:text-5xl">{round.bank}</span>
      </div>
      <Podium team="b" name={teams.b.name} score={teams.b.score} status={statusFor("b", round)} />
    </div>
  );
}

interface PodiumProps {
  team: TeamId;
  name: string;
  score: number;
  status: string | null;
}

/** A family's podium: colored front, name plate and a lit score window. */
function Podium({ team, name, score, status }: PodiumProps) {
  const active = status !== null;

  return (
    <div
      className={`relative flex flex-col items-center gap-1.5 rounded-2xl bg-gradient-to-b px-3 pt-2 pb-3 text-center transition ${TEAM_COLORS[team].podium} ${
        active
          ? "shadow-[0_0_30px_var(--color-bulb-400)] ring-4 ring-bulb-400"
          : "shadow-[inset_0_2px_0_rgb(255_255_255/0.3),inset_0_-5px_0_rgb(0_0_0/0.3)] saturate-75"
      }`}
    >
      <span className="line-clamp-1 text-base font-extrabold tracking-wide text-cream uppercase sm:text-xl">
        {name}
      </span>
      <span className="font-display w-full rounded-lg bg-navy-950/80 py-1 text-3xl text-bulb-400 tabular-nums shadow-[inset_0_2px_8px_rgb(0_0_0/0.8)] [text-shadow:0_0_14px_rgb(255_207_74/0.6)] sm:text-5xl">
        {score}
      </span>
      {status && (
        <span className="animate-pop-in absolute -top-3 rounded-full bg-bulb-400 px-3 py-0.5 text-xs font-extrabold tracking-wider text-navy-950 uppercase shadow">
          {status}
        </span>
      )}
    </div>
  );
}
