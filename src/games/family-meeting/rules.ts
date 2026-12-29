import type { Award } from "@/core/scoring/scoring";

export const WORDS_PER_TURN = 3;

/** Convincing the family is worth 2. Using all three words is worth 1, even when guilty. */
export function scoreExcuse(accusedId: string, freed: boolean, usedAllWords: boolean): Award[] {
  const awards: Award[] = [];
  if (freed) awards.push({ playerId: accusedId, points: 2, reason: "Found not guilty" });
  if (usedAllWords) {
    awards.push({ playerId: accusedId, points: 1, reason: "Used all three strange words" });
  }
  return awards;
}
