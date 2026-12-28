import { shuffle, type Rng } from "@/core/random/random";
import type { Award } from "@/core/scoring/scoring";

export const DEFAULT_PREPARE_MS = 60_000;
export const DEFAULT_SPEAK_MS = 90_000;
export const DEFAULT_REBUTTAL_MS = 45_000;

export type Sides = { for: string[]; against: string[] };

/** Draws both sides at random. At least one person must be left over to vote. */
export function assignSides(
  playerIds: readonly string[],
  sideSize: number,
  rng: Rng = Math.random,
): Sides {
  if (sideSize < 1 || playerIds.length < sideSize * 2 + 1) {
    throw new RangeError(`Sides of ${sideSize} leave nobody to vote`);
  }
  const order = shuffle(playerIds, rng);
  return { for: order.slice(0, sideSize), against: order.slice(sideSize, sideSize * 2) };
}

/** Winners get 2 points each. In a tie, everyone who debated gets 1. */
export function scoreDebate(sides: Sides, result: "for" | "against" | "tie"): Award[] {
  if (result === "tie") {
    return [...sides.for, ...sides.against].map((playerId) => ({
      playerId,
      points: 1,
      reason: "Tied a debate",
    }));
  }
  return sides[result].map((playerId) => ({ playerId, points: 2, reason: "Won a debate" }));
}
