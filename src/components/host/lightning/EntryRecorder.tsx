"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { displayAnswer, findMatchingAnswer } from "@/lib/game/matching";
import type { Survey } from "@/lib/game/types";
import { useGame } from "../GameProvider";
import { AnswerPicker } from "./AnswerPicker";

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
  const { setTyping } = useGame();

  // If this form goes away mid-answer (e.g. to fix a match), don't leave the clock held.
  const setTypingRef = useRef(setTyping);
  useEffect(() => {
    setTypingRef.current = setTyping;
  });
  useEffect(() => () => setTypingRef.current(false), []);

  function finish(text: string, answerIndex: number | null) {
    setTyping(false); // the clock starts again for the next question
    onRecord(text, answerIndex);
  }

  function record(answerIndex: number | null, fallbackText = "") {
    if (answerIndex !== null && answerIndex === takenAnswerIndex) {
      setDuplicate(true);
      setTyping(false); // they need a new answer, and that's on the clock
      return;
    }
    finish(response || fallbackText, answerIndex);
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
          // Touch keyboards: don't let autocorrect swap a quick answer for another word.
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="done"
          value={response}
          onChange={(e) => {
            const next = e.target.value;
            // The first keystroke stops the clock; clearing the box starts it again.
            if (!response.trim() !== !next.trim()) setTyping(next.trim() !== "");
            setResponse(next);
            setDuplicate(false);
          }}
          placeholder="Type what they said…"
          className="min-w-0 flex-1 rounded-xl bg-navy-950/80 px-4 py-2.5 text-lg ring-1 ring-white/15 outline-none focus:ring-2 focus:ring-bulb-400"
        />
        <Button type="submit" disabled={!response.trim()}>
          Lock in
        </Button>
        <Button variant="ghost" onClick={() => finish("Pass", null)} title="Skip this question">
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
          className="text-sm font-semibold text-bulb-300 underline-offset-2 hover:underline"
        >
          {showAnswers ? "Hide survey answers" : "✋ Choose the match yourself (shows answers)"}
        </button>
        {showAnswers && (
          <div className="mt-2">
            <AnswerPicker
              survey={survey}
              takenAnswerIndex={takenAnswerIndex}
              onPick={(answerIndex) =>
                record(
                  answerIndex,
                  answerIndex === null
                    ? "No match"
                    : displayAnswer(survey.answers[answerIndex].text),
                )
              }
            />
          </div>
        )}
        <p className="mt-2 text-xs text-cream/50">
          Lock in guesses the match from what you type. If it guesses wrong, use ✎ on the board to
          fix it.
        </p>
      </div>
    </div>
  );
}
