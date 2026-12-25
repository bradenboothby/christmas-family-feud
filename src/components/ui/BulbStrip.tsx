import type { CSSProperties } from "react";

const BULB_COLORS = [
  "var(--color-cherry-500)",
  "var(--color-evergreen-500)",
  "var(--color-bulb-400)",
] as const;
const CHASE_STEP_S = 0.4;

interface BulbStripProps {
  count: number;
  className?: string;
  /** Bulb diameter in px. */
  size?: number;
}

/** A row of chasing marquee bulbs in red, green and gold. */
export function BulbStrip({ count, className = "", size = 10 }: BulbStripProps) {
  return (
    <div aria-hidden className={`flex justify-between ${className}`}>
      {Array.from({ length: count }, (_, i) => (
        <span
          key={i}
          className="bulb shrink-0"
          style={
            {
              width: size,
              height: size,
              "--bulb": BULB_COLORS[i % BULB_COLORS.length],
              "--chase": `${(i % 3) * CHASE_STEP_S}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

interface MarqueeFrameProps {
  children: React.ReactNode;
  className?: string;
  /** Bulbs along the top and bottom edges. */
  bulbs?: number;
}

/** Wraps content in a stage frame with chasing bulbs along the top and bottom. */
export function MarqueeFrame({ children, className = "", bulbs = 24 }: MarqueeFrameProps) {
  return (
    <div
      className={`relative rounded-[28px] bg-gradient-to-b from-navy-700 to-navy-900 p-1.5 shadow-[0_0_0_3px_var(--color-bulb-500),0_0_40px_rgb(255_207_74/0.25),0_20px_50px_rgb(0_0_0/0.6)] ${className}`}
    >
      <BulbStrip count={bulbs} className="px-6 pt-2 pb-1.5" />
      <div className="rounded-[22px] bg-navy-950/70 p-3 shadow-[inset_0_2px_12px_rgb(0_0_0/0.7)] sm:p-4">
        {children}
      </div>
      <BulbStrip count={bulbs} className="px-6 pt-1.5 pb-2" />
    </div>
  );
}
