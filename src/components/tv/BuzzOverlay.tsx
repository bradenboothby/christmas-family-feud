"use client";

import { useState } from "react";
import { TEAM_COLORS } from "@/components/stage/teamColors";
import { formatSeconds, type BuzzerState } from "@/lib/buzzer/buzzer";
import type { Team, TeamId } from "@/lib/game/types";

/**
 * The session to celebrate: only one that locks while the TV is watching, so a
 * refreshed TV doesn't replay an old buzz.
 */
function useNewLock(buzzer: BuzzerState): BuzzerState | null {
  const lockedSession = buzzer.status === "locked" ? buzzer.session : null;
  const [seen, setSeen] = useState(lockedSession);
  const [celebrating, setCelebrating] = useState<BuzzerState | null>(null);

  if (lockedSession !== seen) {
    setSeen(lockedSession);
    setCelebrating(lockedSession === null ? null : buzzer);
  }
  return celebrating;
}

/** A big full-screen flash in the family's color when it rings in first. */
export function BuzzOverlay({
  buzzer,
  teams,
}: {
  buzzer: BuzzerState;
  teams: Record<TeamId, Team>;
}) {
  const locked = useNewLock(buzzer);
  if (!locked) return null;

  const [winner] = locked.buzzes;
  return (
    <div
      key={locked.session}
      aria-hidden
      className="animate-strike pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-navy-950/50"
    >
      <div
        className={`flex flex-col items-center gap-3 rounded-[2.5rem] bg-gradient-to-b px-16 py-10 ring-8 ring-bulb-400 ${TEAM_COLORS[winner.team].podium} ${TEAM_COLORS[winner.team].glow}`}
      >
        <span className="text-8xl">🔔</span>
        <span className="font-display text-6xl text-cream sm:text-8xl">
          {teams[winner.team].name}
        </span>
        {winner.name && <span className="font-display text-4xl text-bulb-300">{winner.name}</span>}
        <span className="font-display text-3xl text-cream/80 tabular-nums">
          {formatSeconds(winner.afterMs)}
        </span>
      </div>
    </div>
  );
}
