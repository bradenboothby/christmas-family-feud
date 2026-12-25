import type { Team, TeamId } from "@/lib/game/types";
import { describeMissing, type ShowComponent } from "@/lib/show/presence";

interface PauseCardProps {
  missing: ShowComponent[];
  teams: Record<TeamId, Pick<Team, "name">> | null;
  children?: React.ReactNode;
}

/** Full-screen "game paused" notice, naming the screens that dropped out. */
export function PauseCard({ missing, teams, children }: PauseCardProps) {
  return (
    <div
      role="alertdialog"
      aria-label="Game paused"
      className="fixed inset-0 z-40 flex items-center justify-center bg-navy-950/85 p-6 backdrop-blur-sm"
    >
      <div className="animate-pop-in flex max-w-lg flex-col items-center gap-4 rounded-3xl bg-navy-900 p-8 text-center ring-2 ring-bulb-400 shadow-[0_0_60px_rgb(255_207_74/0.25)]">
        <p className="font-display text-6xl text-bulb-400" aria-hidden>
          ⏸
        </p>
        <h2 className="font-display text-4xl text-cream">Game paused</h2>
        <p className="text-xl text-cream/80">
          Waiting for the{" "}
          <strong className="text-bulb-300">{describeMissing(missing, teams)}</strong> to reconnect…
        </p>
        {children}
      </div>
    </div>
  );
}
