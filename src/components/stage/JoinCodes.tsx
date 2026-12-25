"use client";

import { useEffect, useState } from "react";
import type { JoinInfo } from "@/lib/buzzer/join";
import { TEAM_IDS, type Team, type TeamId } from "@/lib/game/types";
import type { Connections } from "@/lib/show/presence";
import { TEAM_COLORS } from "./teamColors";

interface JoinCodesProps {
  teams: Record<TeamId, Pick<Team, "name">> | null;
  connections: Connections;
}

/** A QR code per family that opens its buzzer on a phone, with how many phones have joined. */
export function JoinCodes({ teams, connections }: JoinCodesProps) {
  const [info, setInfo] = useState<JoinInfo | null>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/join")
      .then((response) => response.json() as Promise<JoinInfo>)
      .then((result) => !cancelled && setInfo(result))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="grid w-full max-w-4xl gap-6 sm:grid-cols-2">
      {TEAM_IDS.map((team, i) => {
        const phones = connections.buzzers[team];
        const join = info?.teams[team];
        return (
          <div
            key={team}
            className={`animate-rise-in flex flex-col items-center gap-3 rounded-3xl bg-gradient-to-b p-5 ring-4 ${TEAM_COLORS[team].podium} ${
              phones > 0 ? "ring-bulb-400" : "ring-white/15"
            }`}
            style={{ animationDelay: `${i * 120}ms` }}
          >
            <p className="font-display text-3xl text-cream">
              {teams?.[team].name ?? `Team ${i + 1}`}
            </p>
            <div className="aspect-square w-48 rounded-2xl bg-white p-2 shadow-lg sm:w-56">
              {join && (
                // An SVG we generated ourselves, shown as an image.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={`data:image/svg+xml;utf8,${encodeURIComponent(join.qrSvg)}`}
                  alt={`QR code for ${join.url}`}
                  className="size-full [image-rendering:pixelated]"
                />
              )}
            </div>
            <p className="font-mono text-sm text-cream/80">{join?.url.replace("http://", "")}</p>
            <p
              className={`rounded-full px-4 py-1 text-sm font-extrabold tracking-wider uppercase ${
                phones > 0
                  ? "bg-bulb-400 text-navy-950"
                  : "animate-twinkle bg-navy-950/50 text-cream/70"
              }`}
            >
              {phones === 0
                ? "Scan to get your buzzer"
                : `✓ ${phones} buzzer${phones === 1 ? "" : "s"} ready`}
            </p>
          </div>
        );
      })}
    </div>
  );
}
