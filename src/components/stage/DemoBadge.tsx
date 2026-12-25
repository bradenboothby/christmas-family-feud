/** Marks a demo game, so nobody mistakes the made-up boards for the real ones. */
export function DemoBadge() {
  return (
    <span className="rounded-full bg-bulb-400 px-3 py-1 text-xs font-extrabold tracking-widest text-navy-950 uppercase">
      🧪 Demo game
    </span>
  );
}
