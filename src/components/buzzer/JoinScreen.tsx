"use client";

import { useSyncExternalStore } from "react";
import { TEAM_COLORS } from "@/components/stage/teamColors";
import { BulbStrip } from "@/components/ui/BulbStrip";
import { MAX_NAME_LENGTH } from "@/lib/buzzer/buzzer";
import type { TeamId } from "@/lib/game/types";
import type { TeamView } from "@/lib/show/messages";
import { loadPlayerName } from "@/lib/storage";

const noSubscription = () => () => {};

interface JoinScreenProps {
  team: TeamId;
  view: TeamView | null;
  onJoin: (name: string) => void;
}

export function JoinScreen({ team, view, onJoin }: JoinScreenProps) {
  const savedName = useSyncExternalStore(noSubscription, loadPlayerName, () => "");
  const teamName = view?.teams[team].name ?? (team === "a" ? "Team 1" : "Team 2");

  return (
    <main
      className={`fixed inset-0 flex flex-col items-center justify-center gap-8 overflow-y-auto bg-gradient-to-b px-6 py-10 text-center ${TEAM_COLORS[team].screen}`}
    >
      <div className="animate-rise-in flex flex-col items-center gap-3">
        <p className="text-sm font-bold tracking-[0.3em] text-bulb-300 uppercase">
          The Merry Survey
        </p>
        <BulbStrip count={10} size={8} className="w-56" />
        <h1 className="font-display text-5xl leading-none text-cream [text-shadow:0_4px_0_rgb(0_0_0/0.35)]">
          {teamName}
        </h1>
        <BulbStrip count={10} size={8} className="w-56" />
        <p className="text-lg text-cream/80">This phone is your family&apos;s buzzer.</p>
      </div>

      <form
        className="animate-rise-in flex w-full max-w-xs flex-col gap-4 [animation-delay:120ms]"
        onSubmit={(event) => {
          event.preventDefault();
          onJoin(String(new FormData(event.currentTarget).get("name") ?? ""));
        }}
      >
        <label className="flex flex-col gap-2 text-left">
          <span className="text-sm font-bold tracking-wider text-cream/70 uppercase">
            Your name <span className="font-normal normal-case">(optional)</span>
          </span>
          <input
            key={savedName}
            name="name"
            defaultValue={savedName}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="nickname"
            enterKeyHint="go"
            placeholder="e.g. Grandma"
            className="rounded-2xl bg-navy-950/50 px-4 py-3 text-center text-xl font-bold text-cream ring-2 ring-white/20 placeholder:text-cream/30 focus:ring-bulb-400 focus:outline-none"
          />
        </label>
        <button
          type="submit"
          className="font-display rounded-full bg-gradient-to-b from-bulb-300 to-bulb-500 py-4 text-2xl text-navy-950 shadow-[0_6px_0_var(--color-bulb-500),0_0_40px_rgb(255_207_74/0.4)] transition active:translate-y-1 active:shadow-[0_2px_0_var(--color-bulb-500)]"
        >
          🔔 Get my buzzer
        </button>
      </form>

      <p className="max-w-xs text-sm text-cream/50">
        Your name shows on the TV when you ring in first. Keep this page open during the game.
      </p>
    </main>
  );
}
