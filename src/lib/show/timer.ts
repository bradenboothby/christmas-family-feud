/**
 * The lightning-round clock, stored as plain data so the host and the TV can both
 * compute the same countdown from it. Times are epoch milliseconds (`Date.now()`);
 * the host and TV run on the same machine, so they share a clock.
 */
export interface TimerState {
  seconds: number;
  /** Time spent running before the current run started. */
  elapsedMs: number;
  /** When the current run started, or null while paused. */
  runningSince: number | null;
}

export function createTimer(seconds: number): TimerState {
  return { seconds, elapsedMs: 0, runningSince: null };
}

function elapsed(timer: TimerState, now: number): number {
  const running = timer.runningSince === null ? 0 : now - timer.runningSince;
  return timer.elapsedMs + running;
}

/** Whole seconds left, rounded up so the display shows "1" until time is truly up. */
export function remainingSeconds(timer: TimerState, now: number): number {
  const remainingMs = timer.seconds * 1000 - elapsed(timer, now);
  return Math.max(0, Math.ceil(remainingMs / 1000));
}

export function isTimerRunning(timer: TimerState, now: number): boolean {
  return timer.runningSince !== null && remainingSeconds(timer, now) > 0;
}

export function startTimer(timer: TimerState, now: number): TimerState {
  if (timer.runningSince !== null || remainingSeconds(timer, now) === 0) return timer;
  return { ...timer, runningSince: now };
}

export function pauseTimer(timer: TimerState, now: number): TimerState {
  if (timer.runningSince === null) return timer;
  return { ...timer, elapsedMs: elapsed(timer, now), runningSince: null };
}

export function resetTimer(timer: TimerState): TimerState {
  return createTimer(timer.seconds);
}
