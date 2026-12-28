import type { Award } from "@/core/scoring/scoring";

export const SLIDES_PER_PRESENTER = 5;
export const DEFAULT_PREPARE_MS = 60_000;
export const DEFAULT_PRESENT_MS = 2 * 60_000;

export const VOTE_CATEGORIES = ["Funniest", "Most convincing", "Most unhinged"] as const;
export type VoteCategory = (typeof VOTE_CATEGORIES)[number];

/** One entry per presenting act: a single player, or both people in a pair. */
export type Act = readonly string[];

/** A clear winner earns 2 points, tied winners 1 each. Both people in a pair get the points. */
export function scoreCategory(category: VoteCategory, winners: readonly Act[]): Award[] {
  const points = winners.length === 1 ? 2 : 1;
  return winners.flatMap((act) =>
    act.map((playerId) => ({ playerId, points, reason: `${category} presentation` })),
  );
}
