import { otherTeam } from "./rules";
import type { FaceoffState, TeamId } from "./types";

/**
 * Face-off rules, as pure functions over FaceoffState.
 * A pick is the index of the revealed answer (lower is better) or null for a miss.
 */

export function startFaceoff(first: TeamId): FaceoffState {
  return { first, turn: first, picks: {}, winner: null };
}

/** Records the answering family's pick and works out who answers next or who won. */
export function recordPick(faceoff: FaceoffState, pick: number | null): FaceoffState | null {
  if (faceoff.winner) return faceoff;
  const picks = { ...faceoff.picks, [faceoff.turn]: pick };
  const second = otherTeam(faceoff.first);

  // The #1 answer wins outright.
  if (pick === 0) return { ...faceoff, picks, winner: faceoff.turn };
  // The other family still gets to answer.
  if (faceoff.turn === faceoff.first) return { ...faceoff, picks, turn: second };

  const winner = betterPick(faceoff.first, picks[faceoff.first] ?? null, second, pick);
  // Both missed: the face-off starts over (open the buzzers again).
  if (!winner) return null;
  return { ...faceoff, picks, winner };
}

function betterPick(
  first: TeamId,
  firstPick: number | null,
  second: TeamId,
  secondPick: number | null,
): TeamId | null {
  if (firstPick === null && secondPick === null) return null;
  if (firstPick === null) return second;
  if (secondPick === null) return first;
  return secondPick < firstPick ? second : first;
}
