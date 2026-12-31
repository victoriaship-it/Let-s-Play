import { shuffle, type Rng } from "@/core/random/random";
import type { Award } from "@/core/scoring/scoring";

/*
 * Shared by the games where people take turns in the spotlight: Pitch Me If You Can, Family
 * Meeting and Say It Like. Each game deals a card for a turn and decides what it is worth.
 */
export type TurnSettings = { categories: string[]; talkMs: number; prepareMs?: number };

export type TurnRound<Card> = {
  settings: TurnSettings;
  /** Who goes, in order. One turn each. */
  order: string[];
  turn: number;
  /** "order" and "result" are shared. The rest belong to the game. "reveal" ends every turn. */
  phase: string;
  card: Card | null;
  /** Everything won so far. Points only reach the scoreboard when the round ends. */
  awards: Award[];
  turnAwards: Award[];
};

export const createTurnRound = <Card>(
  settings: TurnSettings,
  playerIds: readonly string[],
  rng: Rng = Math.random,
): TurnRound<Card> => ({
  settings,
  order: shuffle(playerIds, rng),
  turn: 0,
  phase: "order",
  card: null,
  awards: [],
  turnAwards: [],
});

/** Ends a turn once. A second tap on the same turn changes nothing. */
export const endTurn = <Card>(round: TurnRound<Card>, won: Award[]): TurnRound<Card> =>
  round.phase === "reveal"
    ? round
    : { ...round, phase: "reveal", turnAwards: won, awards: [...round.awards, ...won] };

/** Takes back the points of a turn, so a wrong tap can be put right. */
export const reopenTurn = <Card>(round: TurnRound<Card>, phase: string): TurnRound<Card> =>
  round.phase === "reveal"
    ? {
        ...round,
        phase,
        turnAwards: [],
        awards: round.awards.slice(0, round.awards.length - round.turnAwards.length),
      }
    : round;

/** Drops people who left before their turn came. Turns already taken stay. */
export const withoutLeavers = <Card>(
  round: TurnRound<Card>,
  activeIds: readonly string[],
): TurnRound<Card> => {
  const started = round.phase === "order" ? 0 : round.turn + 1;
  return {
    ...round,
    order: round.order.filter((id, index) => index < started || activeIds.includes(id)),
  };
};

/** The next player after this one, going round the whole group. */
export function playerAfter(playerIds: readonly string[], playerId: string, steps = 1): string {
  const at = playerIds.indexOf(playerId);
  return playerIds[(at + steps) % playerIds.length]!;
}
