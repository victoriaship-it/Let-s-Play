import { pickRandom, shuffle, type Rng } from "@/core/random/random";
import type { Award } from "@/core/scoring/scoring";
import type { SensitiveSubject } from "@/core/types";
import { CLOSERS, OPENERS, type SlideType } from "./slides";

export const SLIDES_PER_PRESENTER = 5;
export const DEFAULT_PREPARE_MS = 60_000;
export const DEFAULT_PRESENT_MS = 2 * 60_000;
export const BIG_GROUP = 10;
export const BIG_GROUP_PRESENTERS = 6;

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

/** Random order. In pairs, one person presents alone if the number is odd. */
export function makeActs(
  presenterIds: readonly string[],
  inPairs: boolean,
  rng: Rng = Math.random,
): string[][] {
  const order = shuffle(presenterIds, rng);
  const size = inPairs ? 2 : 1;
  return Array.from({ length: Math.ceil(order.length / size) }, (_, i) =>
    order.slice(i * size, (i + 1) * size),
  );
}

/** With 10 or more players, a random few present so nobody waits too long. */
export const suggestPresenters = (playerIds: readonly string[], rng: Rng = Math.random) =>
  playerIds.length >= BIG_GROUP
    ? shuffle(playerIds, rng).slice(0, BIG_GROUP_PRESENTERS)
    : [...playerIds];

/** Opens and closes with a slide made for that. The three between are all different types. */
export function pickSlideTypes(types: readonly SlideType[], rng: Rng = Math.random): SlideType[] {
  const middle = types.filter((type) => !OPENERS.includes(type) && !CLOSERS.includes(type));
  return [
    pickRandom(OPENERS, rng)!,
    ...shuffle(middle, rng).slice(0, SLIDES_PER_PRESENTER - 2),
    pickRandom(CLOSERS, rng)!,
  ];
}

export type PartySettings = {
  inPairs: boolean;
  categories: string[];
  excludedSubjects: SensitiveSubject[];
  prepareMs: number;
  presentMs: number;
};

export type PartyRound = {
  settings: PartySettings;
  phase: "order" | "topic" | "prepare" | "present" | "applause" | "vote" | "result";
  acts: string[][];
  actIndex: number;
  topic: string;
  swapped: boolean;
  slideIds: string[];
  slideIndex: number;
  timeUp: boolean;
  /** Winning act numbers for each vote. More than one means a tie. */
  winners: Record<VoteCategory, number[]>;
  awards: Award[];
};

export const createPartyRound = (settings: PartySettings, acts: string[][]): PartyRound => ({
  settings,
  phase: "order",
  acts,
  actIndex: 0,
  topic: "",
  swapped: false,
  slideIds: [],
  slideIndex: 0,
  timeUp: false,
  winners: { Funniest: [], "Most convincing": [], "Most unhinged": [] },
  awards: [],
});

/** Drops people who left before their turn came. Acts that have been on stay. */
export const withoutLeavers = (round: PartyRound, activeIds: readonly string[]): PartyRound => {
  const started = round.phase === "order" ? 0 : round.actIndex + 1;
  return {
    ...round,
    acts: round.acts
      .map((act, index) => (index < started ? act : act.filter((id) => activeIds.includes(id))))
      .filter((act) => act.length > 0),
  };
};

export function finishParty(round: PartyRound, winners: PartyRound["winners"]): PartyRound {
  const awards = VOTE_CATEGORIES.flatMap((category) =>
    scoreCategory(
      category,
      winners[category].map((index) => round.acts[index]!),
    ),
  );
  return { ...round, phase: "result", winners, awards };
}
