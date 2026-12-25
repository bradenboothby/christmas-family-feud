"use client";

import { TEAM_COLORS } from "@/components/stage/teamColors";
import { Button } from "@/components/ui/Button";
import { buzzerApi } from "@/lib/buzzer/client";
import { formatSeconds } from "@/lib/buzzer/buzzer";
import { otherTeam } from "@/lib/game/rules";
import { useGame } from "../GameProvider";

/** Open the phone buzzers for a face-off and see who rang in first (they answer first). */
export function BuzzerPanel() {
  const { state, buzzer, showJoinCodes, setShowJoinCodes } = useGame();
  const { teams } = state;
  const [winner, runnerUp] = buzzer.buzzes;

  return (
    <section
      aria-label="Buzzers"
      className="flex flex-col gap-3 rounded-2xl bg-navy-900/80 p-4 ring-1 ring-white/10 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="font-display text-sm tracking-widest text-bulb-300">🔔 Buzzers</span>

        {buzzer.status === "closed" && (
          <Button onClick={() => void buzzerApi.open()} title="Shortcut: Space">
            Open buzzers
          </Button>
        )}

        {buzzer.status === "open" && (
          <>
            <span className="animate-twinkle rounded-full bg-bulb-400 px-4 py-1.5 font-bold text-navy-950">
              Open — waiting for a buzz…
            </span>
            <Button variant="ghost" size="sm" onClick={() => void buzzerApi.close()}>
              Close
            </Button>
          </>
        )}

        {buzzer.status === "locked" && winner && (
          <>
            <span
              className={`animate-pop-in flex items-center gap-2 rounded-xl bg-gradient-to-b px-4 py-1.5 font-extrabold text-cream ring-2 ring-bulb-400 ${TEAM_COLORS[winner.team].podium}`}
            >
              {teams[winner.team].name}
              {winner.name && <span className="text-bulb-300">· {winner.name}</span>}
              <span className="tabular-nums text-cream/80">{formatSeconds(winner.afterMs)}</span>
            </span>
            {runnerUp && (
              <span className="text-sm text-cream/60">
                {teams[otherTeam(winner.team)].name} +
                {formatSeconds(runnerUp.afterMs - winner.afterMs)}
              </span>
            )}
            <Button variant="ghost" size="sm" onClick={() => void buzzerApi.open()}>
              Open again
            </Button>
            <Button variant="ghost" size="sm" onClick={() => void buzzerApi.close()}>
              Clear
            </Button>
          </>
        )}
      </div>

      <Button
        variant="ghost"
        size="sm"
        aria-pressed={showJoinCodes}
        onClick={() => setShowJoinCodes(!showJoinCodes)}
      >
        {showJoinCodes ? "Hide" : "Show"} join codes on TV
      </Button>
    </section>
  );
}
