"use client";

import { useEffect, useRef, useState } from "react";
import { TEAM_COLORS } from "@/components/stage/teamColors";
import { buzzerApi } from "@/lib/buzzer/client";
import { formatSeconds } from "@/lib/buzzer/buzzer";
import { canBuzz, phoneMode, type PhoneMode } from "@/lib/buzzer/phoneMode";
import { otherTeam } from "@/lib/game/rules";
import type { TeamId } from "@/lib/game/types";
import type { BuzzerMessage, TeamView } from "@/lib/show/messages";
import { describeMissing } from "@/lib/show/presence";
import { sounds } from "@/lib/sound";
import type { Player } from "./BuzzerApp";
import { BigBuzzer } from "./BigBuzzer";

interface BuzzerScreenProps {
  team: TeamId;
  feed: { message: BuzzerMessage | null; connected: boolean };
  player: Player;
  onRename: () => void;
}

const NOT_YET_MS = 900;

/** Phones vibrate where supported (Android); iPhones simply ignore it. */
function vibrate(pattern: number | number[]) {
  navigator.vibrate?.(pattern);
}

export function BuzzerScreen({ team, feed, player, onRename }: BuzzerScreenProps) {
  const [pressedSession, setPressedSession] = useState<number | null>(null);
  const [notYet, setNotYet] = useState(0);

  const { message, connected } = feed;
  const view = message?.view ?? null;
  const mode = phoneMode({ team, deviceId: player.deviceId, message, connected, pressedSession });

  useBuzzerFeedback(mode, message?.buzzer.session ?? 0);

  // Let a "not yet!" shake play out, then go back to the normal label.
  useEffect(() => {
    if (notYet === 0) return;
    const timeout = setTimeout(() => setNotYet(0), NOT_YET_MS);
    return () => clearTimeout(timeout);
  }, [notYet]);

  function press() {
    if (!message) return;
    if (canBuzz(mode)) {
      setPressedSession(message.buzzer.session);
      vibrate(25);
      void buzzerApi.buzz(team, player.name, player.deviceId);
    } else if (mode.kind === "closed" || mode.kind === "lobby" || mode.kind === "paused") {
      setNotYet((count) => count + 1);
      vibrate([10, 40, 10]);
    }
  }

  const status = statusText(mode, team, view, player);

  return (
    <main
      className={`fixed inset-0 flex touch-manipulation flex-col overflow-hidden bg-gradient-to-b pt-[max(env(safe-area-inset-top),1rem)] pb-[max(env(safe-area-inset-bottom),1rem)] select-none [-webkit-touch-callout:none] ${TEAM_COLORS[team].screen}`}
    >
      <ScoreHeader team={team} view={view} connected={connected} />

      <section className="flex flex-1 items-center justify-center px-6">
        <BigBuzzer team={team} mode={mode} notYet={notYet} onPress={press} />
      </section>

      <footer className="flex flex-col items-center gap-1 px-6 text-center">
        <p
          key={`${mode.kind}-${notYet > 0}`}
          className="animate-rise-in font-display text-3xl leading-tight text-cream [text-shadow:0_3px_0_rgb(0_0_0/0.3)]"
          aria-live="assertive"
        >
          {notYet > 0 ? "Not yet!" : status.headline}
        </p>
        <p className="min-h-[1.5em] text-lg text-cream/75">
          {notYet > 0 ? "Wait for the host to open the buzzers." : status.detail}
        </p>
        <button
          type="button"
          onClick={onRename}
          className="mt-3 text-sm text-cream/45 underline-offset-2 active:underline"
        >
          {player.name ? `Buzzing as ${player.name}` : "Add your name"} · change
        </button>
      </footer>
    </main>
  );
}

/** Sounds and vibration as the session changes, so every phone feels the moment. */
function useBuzzerFeedback(mode: PhoneMode, session: number) {
  const previous = useRef<{ kind: PhoneMode["kind"]; session: number } | null>(null);

  useEffect(() => {
    const before = previous.current;
    previous.current = { kind: mode.kind, session };
    if (!before || (before.kind === mode.kind && before.session === session)) return;

    if (mode.kind === "open" && before.kind !== "open") {
      sounds.buzzersOpen();
      vibrate([40, 60, 40]);
    } else if (mode.kind === "won" && before.kind !== "won") {
      sounds.buzzIn();
      vibrate(mode.byThisPhone ? [120, 60, 220] : 120);
    } else if (mode.kind === "lost" && before.kind === "pressed") {
      sounds.tooSlow();
      vibrate(60);
    }
  }, [mode, session]);
}

function statusText(
  mode: PhoneMode,
  team: TeamId,
  view: TeamView | null,
  player: Player,
): { headline: string; detail: string } {
  const teams = view?.teams;
  const nameOf = (id: TeamId) => teams?.[id].name ?? (id === "a" ? "Team 1" : "Team 2");

  switch (mode.kind) {
    case "offline":
      return {
        headline: "Reconnecting…",
        detail: "Make sure this phone is on the same Wi-Fi as the TV.",
      };
    case "waitingForHost":
      return { headline: "Almost there", detail: "Waiting for the host to open the game." };
    case "lobby":
      return { headline: "You're in!", detail: "Hang tight, the show is about to start." };
    case "paused":
      return {
        headline: "Game paused",
        detail: `Waiting for the ${describeMissing(mode.missing, teams)} to reconnect.`,
      };
    case "lightning":
      return { headline: "Lightning round!", detail: "Eyes on the TV ⚡" };
    case "gameOver":
      if (!mode.winner) return { headline: "It's a tie!", detail: "Merry Christmas! 🎄" };
      return mode.winner === team
        ? { headline: "You won! 🏆", detail: "Merry Christmas, champions!" }
        : { headline: `${nameOf(mode.winner)} win`, detail: "Great game. Merry Christmas! 🎄" };
    case "board": {
      const ours = mode.controlling === team;
      const rival = nameOf(otherTeam(team));
      if (mode.stage === "complete") {
        return { headline: "Round over", detail: "Watch the TV for the rest of the board." };
      }
      if (mode.stage === "steal") {
        return ours
          ? { headline: `${rival} can steal`, detail: "Fingers crossed… 🤞" }
          : { headline: "Steal chance!", detail: "Huddle up: one guess for all the points." };
      }
      return ours
        ? { headline: "You're playing!", detail: "Your family has the board." }
        : { headline: `${rival} are playing`, detail: "Think of answers in case you can steal!" };
    }
    case "faceoffDecided":
      return mode.winner === team
        ? { headline: "You won the face-off!", detail: "Play or pass? Tell the host." }
        : {
            headline: `${nameOf(mode.winner)} won the face-off`,
            detail: "Will they play or pass?",
          };
    case "answering":
      return mode.team === team
        ? { headline: "Your turn to answer!", detail: "Beat their answer to win the face-off." }
        : {
            headline: `${nameOf(mode.team)} answering`,
            detail: "They need a higher answer than yours.",
          };
    case "closed":
      return { headline: "Get ready…", detail: "Tap the moment the host opens the buzzers." };
    case "open":
      return { headline: "Buzz in now!", detail: "First family to tap answers first." };
    case "pressed":
      return { headline: "Buzzed!", detail: "Checking who was first…" };
    case "won": {
      const time = formatSeconds(mode.buzz.afterMs);
      if (mode.byThisPhone) {
        return { headline: "You're first!", detail: `Rang in at ${time}. Answer now!` };
      }
      const who = mode.buzz.name && mode.buzz.name !== player.name ? mode.buzz.name : "A teammate";
      return { headline: "Your family's first!", detail: `${who} rang in at ${time}.` };
    }
    case "lost": {
      const rival = nameOf(otherTeam(team));
      const behind = mode.ours && formatSeconds(mode.ours.afterMs - mode.winner.afterMs);
      return {
        headline: `${rival} were faster`,
        detail: behind ? `Only ${behind} behind. So close!` : "Get ready for the next one.",
      };
    }
  }
}

function ScoreHeader({
  team,
  view,
  connected,
}: {
  team: TeamId;
  view: TeamView | null;
  connected: boolean;
}) {
  const rival = otherTeam(team);
  return (
    <header className="flex items-center justify-between gap-4 px-5">
      <div className="min-w-0">
        <p className="flex items-center gap-2 text-xs font-bold tracking-[0.25em] text-cream/60 uppercase">
          <span
            className={`size-2 rounded-full ${connected ? "bg-bulb-300 shadow-[0_0_6px_var(--color-bulb-300)]" : "animate-twinkle bg-cream/40"}`}
          />
          Your family
        </p>
        <p className="font-display truncate text-2xl text-cream">{view?.teams[team].name ?? "…"}</p>
      </div>
      {view && (
        <div className="flex items-end gap-3 text-right">
          <Score label="You" score={view.teams[team].score} highlight />
          <Score label={view.teams[rival].name} score={view.teams[rival].score} />
        </div>
      )}
    </header>
  );
}

function Score({
  label,
  score,
  highlight = false,
}: {
  label: string;
  score: number;
  highlight?: boolean;
}) {
  return (
    <div className="flex flex-col items-end">
      <span className="max-w-24 truncate text-[0.65rem] font-bold tracking-widest text-cream/55 uppercase">
        {label}
      </span>
      <span
        className={`font-display rounded-lg bg-navy-950/60 px-2 tabular-nums ${
          highlight ? "text-2xl text-bulb-400" : "text-lg text-cream/70"
        }`}
      >
        {score}
      </span>
    </div>
  );
}
