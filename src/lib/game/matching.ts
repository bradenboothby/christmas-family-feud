import type { SurveyAnswer } from "./types";

const MIN_PARTIAL_LENGTH = 3;

/** Crude stemmer so "canes"/"cane" and "losing"/"lose" compare equal. */
function stem(word: string): string {
  if (word.length <= 3) return word;
  const base = word.replace(/(ing|ed|es|s)$/, "");
  return base.length > 2 ? base.replace(/e$/, "") : word;
}

/** Lowercases, drops punctuation and stems each word. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .map(stem)
    .join(" ");
}

/** The wording to show on the board: the text before any "/" alternates. */
export function displayAnswer(text: string): string {
  return text.split("/")[0].trim();
}

function isPartialMatch(response: string, variant: string): boolean {
  if (response.length < MIN_PARTIAL_LENGTH || variant.length < MIN_PARTIAL_LENGTH) return false;
  return response.includes(variant) || variant.includes(response);
}

/**
 * Best-effort match of a spoken response against the survey board.
 * Answers like "Star / Angel" accept either variant. An exact match always wins
 * (so "good" picks "Good", not "Not Good"); otherwise the most popular partial
 * match is returned, or null. The host can always override the suggestion.
 */
export function findMatchingAnswer(response: string, answers: SurveyAnswer[]): number | null {
  const normalized = normalize(response);
  if (!normalized) return null;

  const variants = answers.map((answer) => answer.text.split("/").map(normalize));
  const exact = variants.findIndex((list) => list.includes(normalized));
  if (exact !== -1) return exact;

  const partial = variants.findIndex((list) =>
    list.some((variant) => isPartialMatch(normalized, variant)),
  );
  return partial === -1 ? null : partial;
}
