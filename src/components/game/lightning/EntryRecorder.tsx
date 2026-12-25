"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { displayAnswer, findMatchingAnswer } from "@/lib/game/matching";
import type { Survey } from "@/lib/game/types";

interface EntryRecorderProps {
  survey: Survey;
  questionNumber: number;
  /** Answer already given by player 1 for this question; player 2 can't repeat it. */
  takenAnswerIndex: number | null;
  onRecord: (response: string, answerIndex: number | null) => void;
}

/** Remount with a new `key` per question to clear the form. */
export function EntryRecorder({
  survey,
  questionNumber,
  takenAnswerIndex,
  onRecord,
}: EntryRecorderProps) {
  const [response, setResponse] = useState("");
  const [showAnswers, setShowAnswers] = useState(false);
  const [duplicate, setDuplicate] = useState(false);

  function record(answerIndex: number | null, fallbackText = "") {
    if (answerIndex !== null && answerIndex === takenAnswerIndex) {
      setDuplicate(true);
      return;
    }
    onRecord(response || fallbackText, answerIndex);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!response.trim()) return;
    record(findMatchingAnswer(response, survey.answers));
  }

  return (
    <div className="space-y-3 rounded-2xl bg-navy-900/90 p-4 ring-1 ring-bulb-400/40">
      <p className="text-sm font-semibold text-bulb-300">
        Question {questionNumber}: {survey.question}
      </p>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          autoFocus
          value={response}
          onChange={(e) => {
            setResponse(e.target.value);
            setDuplicate(false);
          }}
          placeholder="Type what they said…"
          className="min-w-0 flex-1 rounded-xl bg-navy-950/80 px-4 py-2.5 text-lg ring-1 ring-white/15 outline-none focus:ring-2 focus:ring-bulb-400"
        />
        <Button type="submit" disabled={!response.trim()}>
          Lock in
        </Button>
        <Button variant="ghost" onClick={() => onRecord("Pass", null)} title="Skip this question">
          Pass
        </Button>
      </form>

      {duplicate && (
        <p className="animate-pop-in font-bold text-cherry-500">
          Duplicate answer! Ask them for something else.
        </p>
      )}

      <div>
        <button
          type="button"
          onClick={() => setShowAnswers((s) => !s)}
          className="text-sm text-cream/60 underline-offset-2 hover:underline"
        >
          {showAnswers
            ? "Hide survey answers"
            : "Pick the match by hand (host only — shows answers)"}
        </button>
        {showAnswers && (
          <div className="mt-2 flex flex-wrap gap-2">
            {survey.answers.map((answer, i) => (
              <Button
                key={answer.text}
                size="sm"
                variant="ghost"
                disabled={i === takenAnswerIndex}
                onClick={() => record(i, displayAnswer(answer.text))}
              >
                {answer.text} · {answer.points}
              </Button>
            ))}
            <Button size="sm" variant="danger" onClick={() => record(null, "No match")}>
              No match · 0
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
