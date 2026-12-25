"use client";

import Link from "next/link";
import { SHOW_COMPONENTS, componentLabel, type ShowComponent } from "@/lib/show/presence";
import { useGame } from "./GameProvider";

const ICONS: Record<ShowComponent, string> = { host: "🎙️", tv: "📺", a: "📱", b: "📱" };

/** One light per screen the game needs: TV and both families' buzzers. */
export function ConnectionStatus() {
  const { state, connections, serverConnected } = useGame();

  if (!serverConnected) {
    return (
      <span className="animate-twinkle rounded-xl bg-cherry-600/30 px-3 py-1.5 text-sm font-bold text-cherry-500">
        Can&apos;t reach the server
      </span>
    );
  }

  return (
    <ul className="flex flex-wrap items-center gap-1.5" aria-label="Connected screens">
      {SHOW_COMPONENTS.filter((c) => c !== "host").map((component) => {
        const count = component === "tv" ? connections.tv : connections.buzzers[component];
        const label = componentLabel(component, state.teams);
        const ok = count > 0;
        const pill = (
          <span
            title={ok ? `${label}: connected (${count})` : `${label}: not connected`}
            className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ring-1 ${
              ok
                ? "bg-evergreen-600/25 text-evergreen-500 ring-evergreen-500/50"
                : "bg-cherry-600/20 text-cherry-500 ring-cherry-500/50"
            }`}
          >
            <span aria-hidden>{ICONS[component]}</span>
            <span className="max-w-24 truncate">
              {component === "tv" ? "TV" : state.teams[component].name}
            </span>
            {count > 1 && <span className="tabular-nums">×{count}</span>}
            <span
              className={`size-2 rounded-full ${ok ? "bg-evergreen-500" : "animate-twinkle bg-cherry-500"}`}
            />
          </span>
        );
        return (
          <li key={component}>
            {component === "tv" && !ok ? (
              <Link href="/tv" target="_blank" title="Open the TV screen in a new window">
                {pill}
              </Link>
            ) : (
              pill
            )}
          </li>
        );
      })}
    </ul>
  );
}
