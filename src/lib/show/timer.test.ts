import { describe, expect, it } from "vitest";
import {
  createTimer,
  isTimerRunning,
  pauseTimer,
  remainingSeconds,
  resetTimer,
  startTimer,
} from "./timer";

describe("lightning timer", () => {
  it("counts down while running and rounds up partial seconds", () => {
    const timer = startTimer(createTimer(20), 1_000);
    expect(remainingSeconds(timer, 1_000)).toBe(20);
    expect(remainingSeconds(timer, 1_500)).toBe(20);
    expect(remainingSeconds(timer, 2_000)).toBe(19);
    expect(remainingSeconds(timer, 60_000)).toBe(0);
  });

  it("holds its time while paused and resumes from there", () => {
    let timer = startTimer(createTimer(20), 0);
    timer = pauseTimer(timer, 5_000);
    expect(remainingSeconds(timer, 50_000)).toBe(15);
    expect(isTimerRunning(timer, 50_000)).toBe(false);

    timer = startTimer(timer, 50_000);
    expect(remainingSeconds(timer, 53_000)).toBe(12);
    expect(isTimerRunning(timer, 53_000)).toBe(true);
  });

  it("stops counting as running once time is up", () => {
    const timer = startTimer(createTimer(5), 0);
    expect(isTimerRunning(timer, 5_000)).toBe(false);
    expect(startTimer(pauseTimer(timer, 6_000), 7_000).runningSince).toBeNull();
  });

  it("resets to the full time", () => {
    const timer = resetTimer(pauseTimer(startTimer(createTimer(25), 0), 9_000));
    expect(timer).toEqual(createTimer(25));
  });
});
