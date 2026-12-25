"use client";

import { useEffect, useState } from "react";
import { isTimerRunning, remainingSeconds, type TimerState } from "@/lib/show/timer";

const TICK_MS = 200;

/**
 * Live seconds-left for a shared timer, re-rendering while it runs.
 * Timer times are on the server's clock; `clockOffsetMs` converts this device's clock to it.
 */
export function useCountdown(
  timer: TimerState | null,
  clockOffsetMs: number,
): { remaining: number; running: boolean } {
  // Starts at 0 (not Date.now()) so render stays pure; the interval fills in the clock.
  const [now, setNow] = useState(0);
  const runningSince = timer?.runningSince ?? null;

  useEffect(() => {
    if (runningSince === null) return;
    const tick = () => setNow(Date.now() + clockOffsetMs);
    const interval = setInterval(tick, TICK_MS);
    return () => clearInterval(interval);
  }, [runningSince, clockOffsetMs]);

  if (!timer) return { remaining: 0, running: false };
  // While paused, the remaining time doesn't depend on the clock.
  const at = runningSince === null ? 0 : Math.max(now, runningSince);
  return { remaining: remainingSeconds(timer, at), running: isTimerRunning(timer, at) };
}
