"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { DEMO_LIGHTNING_SURVEYS, DEMO_ROUND_SURVEYS } from "@/data/demoSurveys";
import { LIGHTNING_SURVEYS, ROUND_SURVEYS } from "@/data/surveys";
import { LIGHTNING_TARGET, MAX_ROUNDS, MIN_ROUNDS, multiplierFor } from "@/lib/game/rules";
import { TEAM_IDS, type GameSettings, type TeamId } from "@/lib/game/types";
import { shuffle } from "@/lib/shuffle";
import { useGame } from "./GameProvider";
import { ReadinessChecklist } from "./ReadinessChecklist";
import { MarqueeSign } from "@/components/stage/MarqueeSign";
import { TEAM_COLORS } from "@/components/stage/teamColors";

const ROUND_OPTIONS = Array.from({ length: MAX_ROUNDS - MIN_ROUNDS + 1 }, (_, i) => MIN_ROUNDS + i);

const HOW_TO_PLAY = [
  "Face-off: one player from each family buzzes in. Reveal what they say, then hand control to the family that won it.",
  "That family keeps guessing. Click a tile (or press 1–8) for a correct answer, or ✕ (X) for a wrong one.",
  "Three strikes and the other family gets one chance to steal every point on the board.",
  "Later rounds are worth double and triple points. Highest score wins!",
];

export function SetupScreen() {
  const { state, dispatch, pause, continueWithoutMissing } = useGame();
  const missing = pause.missing.filter((component) => component !== "host");
  const [settings, setSettings] = useState<GameSettings>(state.settings);

  const setTeamName = (team: TeamId, name: string) =>
    setSettings((s) => ({ ...s, teamNames: { ...s.teamNames, [team]: name } }));

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const teamNames = {
      a: settings.teamNames.a.trim() || "Family 1",
      b: settings.teamNames.b.trim() || "Family 2",
    };
    // Starting without every screen means playing on without them until they join.
    if (missing.length > 0) continueWithoutMissing();
    dispatch({
      type: "START_GAME",
      settings: { ...settings, teamNames },
      surveys: shuffle(settings.demoMode ? DEMO_ROUND_SURVEYS : ROUND_SURVEYS),
      lightningSurveys: shuffle(settings.demoMode ? DEMO_LIGHTNING_SURVEYS : LIGHTNING_SURVEYS),
    });
  }

  return (
    <div className="flex flex-1 flex-col items-center gap-8 py-4">
      <MarqueeSign size="lg" />
      <div className="grid w-full items-start gap-8 lg:grid-cols-[1.2fr_1fr]">
        <form
          onSubmit={handleSubmit}
          className="animate-pop-in space-y-7 rounded-3xl bg-navy-900/80 p-6 shadow-2xl ring-1 ring-bulb-400/30 backdrop-blur sm:p-8"
        >
          <div>
            <p className="text-sm font-semibold tracking-widest text-bulb-300 uppercase">
              Real answers from real Christmas polls
            </p>
            <h2 className="font-display mt-1 text-4xl font-bold">Set up your game</h2>
          </div>

          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="mb-3 font-semibold text-bulb-300">Families</legend>
            {TEAM_IDS.map((team, i) => (
              <label key={team} className="block space-y-1.5">
                <span className="flex items-center gap-2 text-sm text-cream/70">
                  <span className={`size-3 rounded-full ${TEAM_COLORS[team].dot}`} />
                  Family {i + 1}
                </span>
                <input
                  value={settings.teamNames[team]}
                  onChange={(e) => setTeamName(team, e.target.value)}
                  maxLength={24}
                  className="w-full rounded-xl bg-navy-950/70 px-4 py-3 text-lg font-bold ring-1 ring-white/15 outline-none focus:ring-2 focus:ring-bulb-400"
                />
              </label>
            ))}
          </fieldset>

          <fieldset>
            <legend className="mb-3 font-semibold text-bulb-300">Rounds</legend>
            <div className="flex flex-wrap gap-2">
              {ROUND_OPTIONS.map((count) => (
                <Button
                  key={count}
                  variant={settings.roundCount === count ? "primary" : "ghost"}
                  aria-pressed={settings.roundCount === count}
                  onClick={() => setSettings((s) => ({ ...s, roundCount: count }))}
                  className="w-14"
                >
                  {count}
                </Button>
              ))}
            </div>
            <p className="mt-2 text-sm text-cream/60">
              Multipliers:{" "}
              {Array.from(
                { length: settings.roundCount },
                (_, i) => `×${multiplierFor(i, settings.roundCount)}`,
              ).join(" · ")}
            </p>
          </fieldset>

          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={settings.lightningRound}
              onChange={(e) => setSettings((s) => ({ ...s, lightningRound: e.target.checked }))}
              className="mt-1 size-5 accent-bulb-400"
            />
            <span>
              <span className="font-semibold">Finish with the Lightning Round</span>
              <span className="block text-sm text-cream/60">
                Two players from the winning family race the clock to score {LIGHTNING_TARGET}{" "}
                points.
              </span>
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-bulb-400/10 p-3 ring-1 ring-bulb-400/30">
            <input
              type="checkbox"
              checked={!!settings.demoMode}
              onChange={(e) => setSettings((s) => ({ ...s, demoMode: e.target.checked }))}
              className="mt-1 size-5 accent-bulb-400"
            />
            <span>
              <span className="font-semibold">🧪 Demo mode</span>
              <span className="block text-sm text-cream/60">
                Plays with made-up, non-Christmas questions so you can test the TV, buzzers and
                lightning round without seeing the real answers.
              </span>
            </span>
          </label>

          <ReadinessChecklist teamNames={settings.teamNames} />

          <Button
            type="submit"
            size="lg"
            className="w-full"
            variant={missing.length ? "ghost" : "primary"}
          >
            {missing.length
              ? `Start anyway (${missing.length} not connected)`
              : settings.demoMode
                ? "🧪 Start a demo game"
                : "🎄 Start the Show"}
          </Button>
        </form>

        <section className="space-y-4 rounded-3xl bg-cherry-700/30 p-6 ring-1 ring-cherry-500/30 sm:p-8">
          <h2 className="font-display text-3xl font-bold text-bulb-300">How to play</h2>
          <ol className="space-y-3">
            {HOW_TO_PLAY.map((step, i) => (
              <li key={step} className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-bulb-400 font-bold text-navy-950">
                  {i + 1}
                </span>
                <span className="text-cream/85">{step}</span>
              </li>
            ))}
          </ol>
          <p className="text-sm text-cream/60">
            Tip: put this on the TV and let the host drive with the keyboard. Made a mistake? Hit
            Undo (U). The 📋 Host sheet button opens a printable list of every answer, in the order
            your game will play them.
          </p>
        </section>
      </div>
    </div>
  );
}
