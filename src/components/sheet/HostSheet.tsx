"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { DEMO_LIGHTNING_SURVEYS, DEMO_ROUND_SURVEYS } from "@/data/demoSurveys";
import { LIGHTNING_SURVEYS, ROUND_SURVEYS } from "@/data/surveys";
import { useStageStream } from "@/hooks/useShowStream";
import { multiplierFor } from "@/lib/game/rules";
import type { GameState, Survey } from "@/lib/game/types";
import { SurveyCard } from "./SurveyCard";

type View = "game" | "all";

/** Printable list of every answer, for the host's eyes only. */
export function HostSheet() {
  const game = useStageStream("viewer").message?.show?.game ?? null;
  const hasGame = !!game && game.phase !== "setup" && game.surveys.length > 0;
  const [view, setView] = useState<View>("game");
  const showGame = hasGame && view === "game";

  return (
    <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8 print:max-w-none print:space-y-4 print:p-0 print:text-black">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold tracking-widest text-bulb-300 uppercase print:text-black">
            Host only, no peeking!
          </p>
          <h1 className="font-display text-4xl font-bold text-bulb-400 print:text-3xl print:text-black">
            The Merry Survey Answer Sheet
          </h1>
          <p className="mt-1 text-cream/70 print:hidden">
            {hasGame
              ? "Questions are listed in the order your current game will play them. This page updates when you start a new game."
              : "No game in progress on this device, so every question is listed. Start a game to see its order."}
          </p>
        </div>

        <div className="flex flex-wrap gap-2 print:hidden">
          {hasGame && (
            <Button variant="ghost" onClick={() => setView(view === "game" ? "all" : "game")}>
              {view === "game" ? "Show every question" : "Show this game only"}
            </Button>
          )}
          <Button onClick={() => window.print()}>🖨️ Print</Button>
          <Link
            href="/host"
            className="inline-flex items-center rounded-xl px-4 py-2 font-bold ring-1 ring-white/15 hover:bg-white/10"
          >
            ← Back to game
          </Link>
        </div>
      </header>

      {showGame ? <GameQuestions game={game} /> : <AllQuestions demo={!!game?.settings.demoMode} />}
    </main>
  );
}

function GameQuestions({ game }: { game: GameState }) {
  const currentRound = game.phase === "round" ? game.round?.index : undefined;

  return (
    <>
      <Section title="Main rounds">
        {game.surveys.map((survey, i) => {
          const multiplier = multiplierFor(i, game.surveys.length);
          const tags = [
            ...(multiplier > 1 ? [`×${multiplier} points`] : []),
            ...(i === currentRound ? ["Now playing"] : []),
          ];
          return (
            <SurveyCard
              key={survey.id}
              label={`Round ${i + 1}`}
              survey={survey}
              tags={tags}
              highlighted={i === currentRound}
            />
          );
        })}
      </Section>

      {game.settings.lightningRound && game.lightningSurveys.length > 0 && (
        <LightningSection surveys={game.lightningSurveys} />
      )}
    </>
  );
}

/** Every question in the bank: the demo set during a demo game, else the real one (on request). */
function AllQuestions({ demo }: { demo: boolean }) {
  const [showReal, setShowReal] = useState(false);

  if (!demo && !showReal) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl bg-navy-900/80 p-10 text-center ring-1 ring-white/10 print:hidden">
        <p className="text-5xl" aria-hidden>
          🙈
        </p>
        <p className="max-w-md text-lg text-cream/80">
          This lists every real answer. Testing first? Start a <strong>demo mode</strong> game and
          this page shows the made-up questions instead.
        </p>
        <Button variant="danger" onClick={() => setShowReal(true)}>
          Show the real answers (spoilers!)
        </Button>
      </div>
    );
  }

  const rounds = demo ? DEMO_ROUND_SURVEYS : ROUND_SURVEYS;
  const lightning = demo ? DEMO_LIGHTNING_SURVEYS : LIGHTNING_SURVEYS;
  return (
    <>
      <Section title={demo ? "Demo round questions" : "Main round questions"}>
        {rounds.map((survey, i) => (
          <SurveyCard key={survey.id} label={`Question ${i + 1}`} survey={survey} />
        ))}
      </Section>
      <LightningSection surveys={lightning} />
    </>
  );
}

function LightningSection({ surveys }: { surveys: Survey[] }) {
  return (
    <Section title="⚡ Lightning round">
      {surveys.map((survey, i) => (
        <SurveyCard key={survey.id} label={`Question ${i + 1}`} survey={survey} />
      ))}
    </Section>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 print:space-y-2">
      <h2 className="font-display text-3xl font-bold print:text-2xl">{title}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-2 print:gap-2">
        {children}
      </div>
    </section>
  );
}
