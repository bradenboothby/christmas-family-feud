import Link from "next/link";
import { MarqueeSign } from "@/components/stage/MarqueeSign";

const SCREENS = [
  {
    href: "/host",
    title: "🎙️ Host controls",
    description: "Run the game from here. Keep this window on your own screen.",
  },
  {
    href: "/tv",
    title: "📺 TV screen",
    description: "Open in another window and share it to the TV. It follows the host.",
  },
  {
    href: "/t1",
    title: "📱 Family buzzers",
    description: "Phones scan the QR codes on the TV, or open /t1 and /t2.",
  },
] as const;

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-10 px-6 py-10 text-center">
      <MarqueeSign size="lg" />
      <div className="grid w-full max-w-4xl gap-4 sm:grid-cols-3">
        {SCREENS.map((screen) => (
          <Link
            key={screen.href}
            href={screen.href}
            className="rounded-2xl bg-navy-900/80 p-6 ring-1 ring-white/15 transition hover:ring-2 hover:ring-bulb-400"
          >
            <p className="font-display text-2xl text-bulb-300">{screen.title}</p>
            <p className="mt-2 text-cream/70">{screen.description}</p>
            <p className="mt-3 font-mono text-sm text-cream/40">{screen.href}</p>
          </Link>
        ))}
      </div>
      <p className="max-w-xl text-sm text-cream/50">
        Every screen talks through this computer&apos;s local server, so they can be on different
        devices on the same Wi-Fi. The game pauses if the host, the TV or a family&apos;s buzzer
        drops out.
      </p>
    </main>
  );
}
