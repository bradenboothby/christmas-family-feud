import { Button } from "@/components/ui/Button";
import { MAX_STRIKES, otherTeam } from "@/lib/game/rules";
import {
  TEAM_IDS,
  type GameAction,
  type RoundState,
  type Team,
  type TeamId,
} from "@/lib/game/types";
import { StrikeIndicator } from "@/components/stage/StrikeOverlay";

interface HostControlsProps {
  round: RoundState;
  teams: Record<TeamId, Team>;
  nextLabel: string;
  dispatch: (action: GameAction) => void;
}

export function HostControls({ round, teams, nextLabel, dispatch }: HostControlsProps) {
  const strike = () => dispatch({ type: "STRIKE" });

  return (
    <section
      aria-label="Host controls"
      className="flex flex-col gap-4 rounded-2xl bg-navy-900/80 p-4 ring-1 ring-white/10 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <StageControls
          round={round}
          teams={teams}
          nextLabel={nextLabel}
          dispatch={dispatch}
          strike={strike}
        />
      </div>
      {(round.stage === "play" || round.stage === "steal") && (
        <StrikeIndicator strikes={round.strikes} max={MAX_STRIKES} />
      )}
    </section>
  );
}

function StageControls({
  round,
  teams,
  nextLabel,
  dispatch,
  strike,
}: HostControlsProps & { strike: () => void }) {
  switch (round.stage) {
    case "faceoff": {
      const faceoff = round.faceoff ?? null;
      const pickTeam = (team: TeamId) => dispatch({ type: "SET_CONTROL", team });

      if (faceoff?.winner) {
        const winner = faceoff.winner;
        return (
          <>
            <Hint>
              <strong>{teams[winner].name}</strong> won the face-off. Play or pass?
            </Hint>
            <div className="flex flex-wrap gap-2">
              <Button onClick={() => pickTeam(winner)} title={`Shortcut: ${winner.toUpperCase()}`}>
                {teams[winner].name} play
              </Button>
              <Button variant="ghost" onClick={() => pickTeam(otherTeam(winner))}>
                Pass to {teams[otherTeam(winner)].name}
              </Button>
            </div>
          </>
        );
      }

      if (faceoff) {
        const answering = teams[faceoff.turn].name;
        return (
          <>
            <Hint>
              <strong>{answering}</strong> answer. Reveal their answer, or ✕ if it&apos;s not on the
              board.
            </Hint>
            <StrikeButton onClick={strike}>Not on the board</StrikeButton>
          </>
        );
      }

      return (
        <>
          <Hint>Face-off! Open the buzzers, or pick who plays.</Hint>
          <div className="flex flex-wrap gap-2">
            {TEAM_IDS.map((team) => (
              <Button
                key={team}
                variant="ghost"
                onClick={() => pickTeam(team)}
                title={`Shortcut: ${team.toUpperCase()}`}
              >
                {teams[team].name} play
              </Button>
            ))}
            <StrikeButton onClick={strike}>Wrong</StrikeButton>
          </div>
        </>
      );
    }

    case "play":
      return (
        <>
          <Hint>
            <strong>{teams[round.controllingTeam!].name}</strong> are guessing — click a tile or
            press its number.
          </Hint>
          <StrikeButton onClick={strike}>Strike</StrikeButton>
        </>
      );

    case "steal": {
      const stealer = teams[otherTeam(round.controllingTeam!)].name;
      return (
        <>
          <Hint>
            <strong>{stealer}</strong> can steal {round.bank} points! Click their answer if
            it&apos;s on the board.
          </Hint>
          <StrikeButton onClick={strike}>Steal failed</StrikeButton>
        </>
      );
    }

    case "complete":
      return (
        <>
          <Hint>
            <strong>{teams[round.winner!].name}</strong> win {round.bank} points! Click tiles to
            show the rest.
          </Hint>
          <Button
            size="lg"
            onClick={() => dispatch({ type: "NEXT_ROUND" })}
            title="Shortcut: Enter"
          >
            {nextLabel} →
          </Button>
        </>
      );
  }
}

function Hint({ children }: { children: React.ReactNode }) {
  return <p className="text-lg text-cream/85">{children}</p>;
}

function StrikeButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <Button variant="danger" onClick={onClick} title="Shortcut: X">
      ✕ {children}
    </Button>
  );
}
