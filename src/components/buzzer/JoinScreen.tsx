"use client";

import { TEAM_COLORS } from "@/components/stage/teamColors";
import { BulbStrip } from "@/components/ui/BulbStrip";
import type { TeamId } from "@/lib/game/types";
import type { TeamView } from "@/lib/show/messages";

interface JoinScreenProps {
  team: TeamId;
  view: TeamView | null;
  onJoin: () => void;
}

/** One tap to join: it also unlocks sound on the phone. */
export function JoinScreen({ team, view, onJoin }: JoinScreenProps) {
  const teamName = view?.teams[team].name ?? (team === "a" ? "Team 1" : "Team 2");

  return (
    <main
      className={`fixed inset-0 flex flex-col items-center justify-center gap-10 overflow-y-auto bg-gradient-to-b px-6 py-10 text-center ${TEAM_COLORS[team].screen}`}
    >
      <div className="animate-rise-in flex flex-col items-center gap-3">
        <p className="text-sm font-bold tracking-[0.3em] text-bulb-300 uppercase">
          The Merry Survey
        </p>
        <BulbStrip count={10} size={8} className="w-56" />
        <h1 className="font-display text-5xl leading-none text-cream [text-shadow:0_4px_0_rgb(0_0_0/0.35)]">
          {teamName}
        </h1>
        <BulbStrip count={10} size={8} className="w-56" />
        <p className="text-lg text-cream/80">This phone is your family&apos;s buzzer.</p>
      </div>

      <button
        type="button"
        onClick={onJoin}
        className="font-display animate-rise-in w-full max-w-xs rounded-full bg-gradient-to-b from-bulb-300 to-bulb-500 py-4 text-2xl text-navy-950 shadow-[0_6px_0_var(--color-bulb-500),0_0_40px_rgb(255_207_74/0.4)] transition [animation-delay:120ms] active:translate-y-1 active:shadow-[0_2px_0_var(--color-bulb-500)]"
      >
        🔔 Join {teamName}
      </button>

      <p className="max-w-xs text-sm text-cream/50">Keep this page open during the game.</p>
    </main>
  );
}
