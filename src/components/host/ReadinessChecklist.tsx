"use client";

import { SHOW_COMPONENTS, componentLabel, type ShowComponent } from "@/lib/show/presence";
import type { TeamId } from "@/lib/game/types";
import { useGame } from "./GameProvider";

const WHERE: Record<ShowComponent, string> = {
  host: "",
  tv: "Open /tv on the TV computer",
  a: "Scan the QR code on the TV, or open /t1",
  b: "Scan the QR code on the TV, or open /t2",
};

/** Before the show: which of the four screens are ready. */
export function ReadinessChecklist({ teamNames }: { teamNames: Record<TeamId, string> }) {
  const { connections, pause } = useGame();
  const teams = { a: { name: teamNames.a || "Family 1" }, b: { name: teamNames.b || "Family 2" } };

  return (
    <div className="space-y-2 rounded-2xl bg-navy-950/50 p-4 ring-1 ring-white/10">
      <p className="text-sm font-bold tracking-widest text-bulb-300 uppercase">Who&apos;s ready</p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {SHOW_COMPONENTS.map((component) => {
          const ready = !pause.missing.includes(component);
          const phones =
            component === "a" || component === "b" ? connections.buzzers[component] : 0;
          return (
            <li key={component} className="flex items-start gap-2">
              <span
                className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                  ready ? "bg-evergreen-500 text-navy-950" : "bg-cherry-600/40 text-cherry-500"
                }`}
              >
                {ready ? "✓" : "!"}
              </span>
              <span>
                <span className="font-semibold">
                  {component === "host" ? "Host controls (you)" : componentLabel(component, teams)}
                  {phones > 1 && <span className="text-cream/50"> ×{phones}</span>}
                </span>
                {!ready && <span className="block text-xs text-cream/55">{WHERE[component]}</span>}
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
