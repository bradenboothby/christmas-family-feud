"use client";

import { useState } from "react";
import type { StrikeFlash } from "@/lib/game/types";

/**
 * Returns the strike to animate, but only for strikes that happen while mounted:
 * not ones restored from storage, and not ones being undone.
 */
function useNewStrike(flash: StrikeFlash | null): StrikeFlash | null {
  const currentId = flash?.id ?? 0;
  const [lastId, setLastId] = useState(currentId);
  const [visible, setVisible] = useState<StrikeFlash | null>(null);

  if (currentId !== lastId) {
    setLastId(currentId);
    setVisible(currentId > lastId ? flash : null);
  }
  return visible;
}

export function StrikeOverlay({ flash }: { flash: StrikeFlash | null }) {
  const strike = useNewStrike(flash);
  if (!strike) return null;

  return (
    <div
      key={strike.id}
      aria-hidden
      className="animate-strike pointer-events-none fixed inset-0 z-50 flex items-center justify-center gap-6 bg-navy-950/40"
    >
      {Array.from({ length: strike.count }, (_, i) => (
        <span
          key={i}
          className="flex size-36 items-center justify-center rounded-3xl border-[10px] border-cherry-500 bg-navy-950/80 text-[8rem] leading-none font-black text-cherry-500 shadow-[0_0_60px_var(--color-cherry-600)] sm:size-48 sm:text-[11rem]"
        >
          ✕
        </span>
      ))}
    </div>
  );
}

export function StrikeIndicator({ strikes, max }: { strikes: number; max: number }) {
  return (
    <div className="flex gap-2" aria-label={`${strikes} of ${max} strikes`}>
      {Array.from({ length: max }, (_, i) => (
        <span
          key={i}
          className={`flex size-10 items-center justify-center rounded-lg border-2 text-2xl font-black ${
            i < strikes
              ? "border-cherry-500 bg-cherry-600/30 text-cherry-500"
              : "border-white/15 text-white/15"
          }`}
        >
          ✕
        </span>
      ))}
    </div>
  );
}
