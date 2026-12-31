import { shuffle, type Rng } from "@/core/random/random";
import type { Award } from "@/core/scoring/scoring";

export const OPTION_COUNT = 6;

/** The real character hidden among five others, in a random order. */
export function makeOptions(
  answer: string,
  everybody: readonly string[],
  rng: Rng = Math.random,
): string[] {
  const others = everybody.filter((character) => character !== answer);
  return shuffle([answer, ...shuffle(others, rng).slice(0, OPTION_COUNT - 1)], rng);
}

/** Everybody who got it scores. The reader scores once, however many people got it. */
export const scoreReading = (readerId: string, guesserIds: readonly string[]): Award[] =>
  guesserIds.length === 0
    ? []
    : [
        { playerId: readerId, points: 1, reason: "Played a character well" },
        ...guesserIds.map((playerId) => ({ playerId, points: 1, reason: "Guessed the character" })),
      ];
