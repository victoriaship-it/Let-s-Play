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

export type DebateSettings = {
  sideSize: number;
  categories: string[];
  excludedSubjects: ("religion" | "politics")[];
  prepareMs: number;
  speakMs: number;
  /** 0 means no rebuttals. */
  rebuttalMs: number;
};

export type Side = "for" | "against";
export type Speech = { side: Side; kind: "opening" | "rebuttal"; ms: number };

export type DebateRound = {
  settings: DebateSettings;
  phase: "topic" | "prepare" | "speak" | "vote" | "result";
  topic: string;
  sides: Sides;
  speechIndex: number;
  result: Side | "tie" | null;
  awards: Award[];
};

/** The biggest side that still leaves somebody to vote. */
export const maxSideSize = (playerCount: number) =>
  Math.min(3, Math.floor((playerCount - 1) / 2));

export const suggestedSideSize = (playerCount: number) => (playerCount >= 10 ? 2 : 1);

export function getSpeeches({ speakMs, rebuttalMs }: DebateSettings): Speech[] {
  const openings: Speech[] = [
    { side: "for", kind: "opening", ms: speakMs },
    { side: "against", kind: "opening", ms: speakMs },
  ];
  if (rebuttalMs === 0) return openings;
  return [
    ...openings,
    { side: "for", kind: "rebuttal", ms: rebuttalMs },
    { side: "against", kind: "rebuttal", ms: rebuttalMs },
  ];
}

export const createDebate = (
  settings: DebateSettings,
  topic: string,
  playerIds: readonly string[],
  rng: Rng = Math.random,
): DebateRound => ({
  settings,
  phase: "topic",
  topic,
  sides: assignSides(playerIds, settings.sideSize, rng),
  speechIndex: 0,
  result: null,
  awards: [],
});

export const finishDebate = (round: DebateRound, result: Side | "tie"): DebateRound => ({
  ...round,
  phase: "result",
  result,
  awards: scoreDebate(round.sides, result),
});
