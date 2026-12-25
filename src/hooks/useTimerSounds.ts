"use client";

import { useEffect, useRef } from "react";
import { TIMER_WARNING_SECONDS } from "@/components/stage/TimerDisplay";
import { sounds } from "@/lib/sound";

/** Ticks through the last few seconds of the lightning clock and buzzes at zero. */
export function useTimerSounds(remaining: number, running: boolean, enabled: boolean) {
  const previousRef = useRef(remaining);

  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = remaining;
    // Only react to the clock counting down, not to resets or a new player's clock.
    if (!enabled || remaining >= previous || previous - remaining > 1) return;
    if (remaining === 0) sounds.strike();
    else if (running && remaining <= TIMER_WARNING_SECONDS) sounds.tick();
  }, [remaining, running, enabled]);
}
