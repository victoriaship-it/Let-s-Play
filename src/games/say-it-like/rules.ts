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

/** A right guess rewards the reader and the person who guessed first. */
export const scoreReading = (readerId: string, guesserId: string | null): Award[] =>
  guesserId === null
    ? []
    : [
        { playerId: readerId, points: 1, reason: "Played a character well" },
        { playerId: guesserId, points: 1, reason: "Guessed the character" },
      ];
