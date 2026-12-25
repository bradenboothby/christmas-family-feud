import { BulbStrip } from "@/components/ui/BulbStrip";

/** The show's title on a lit marquee sign. */
export function MarqueeSign({ size = "sm" }: { size?: "sm" | "lg" }) {
  const large = size === "lg";

  return (
    <div
      className={`relative inline-flex flex-col items-center rounded-2xl bg-gradient-to-b from-cherry-600 to-cherry-700 shadow-[0_0_0_3px_var(--color-bulb-500),0_8px_30px_rgb(200_16_46/0.45)] ${
        large ? "px-10 py-4" : "px-5 py-2"
      }`}
    >
      <BulbStrip count={large ? 18 : 12} size={large ? 12 : 8} className="w-full" />
      <h1
        className={`font-display leading-none text-cream [text-shadow:0_3px_0_var(--color-cherry-700),0_0_18px_rgb(255_207_74/0.6)] ${
          large ? "my-3 text-5xl sm:text-7xl" : "my-1.5 text-xl sm:text-2xl"
        }`}
      >
        The Merry Survey
      </h1>
      {large && (
        <p className="mb-2 text-sm font-bold tracking-[0.3em] text-bulb-300 uppercase">
          ★ A Christmas Game Show ★
        </p>
      )}
      <BulbStrip count={large ? 18 : 12} size={large ? 12 : 8} className="w-full" />
    </div>
  );
}
