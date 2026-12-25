export const TIMER_WARNING_SECONDS = 5;

/** The lightning clock's seconds-left window. */
export function TimerDisplay({
  remaining,
  size = "md",
}: {
  remaining: number;
  size?: "md" | "lg";
}) {
  const urgent = remaining <= TIMER_WARNING_SECONDS;

  return (
    <span
      role="timer"
      aria-live="off"
      className={`font-display rounded-2xl text-center tabular-nums ring-2 ${
        size === "lg" ? "w-40 py-3 text-7xl" : "w-20 py-2 text-4xl"
      } ${
        urgent
          ? "bg-cherry-600 text-cream ring-bulb-400"
          : "bg-navy-950 text-bulb-300 ring-bulb-500/60"
      }`}
    >
      {remaining}
    </span>
  );
}
