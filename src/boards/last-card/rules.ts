import { shuffle, type Rng } from "@/core/random/random";
import { nextSeat, type Turned } from "../board";

export type Shape = "circle" | "triangle" | "cross" | "square" | "star";
export const SHAPES: readonly Shape[] = ["circle", "triangle", "cross", "square", "star"];
/** An "I need" card has no shape and the number 20. */
export type Card = { id: string; shape: Shape | null; number: number };

const NUMBERS: Record<Shape, readonly number[]> = {
  circle: [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14],
  triangle: [1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14],
  cross: [1, 2, 3, 5, 7, 10, 11, 13, 14],
  square: [1, 2, 3, 5, 7, 10, 11, 13, 14],
  star: [1, 2, 3, 4, 5, 7, 8],
};
export const DECK: readonly Card[] = [
  ...SHAPES.flatMap((shape) =>
    NUMBERS[shape].map((number) => ({ id: `${shape}-${number}`, shape, number })),
  ),
  ...[1, 2, 3, 4, 5].map((n) => ({ id: `need-${n}`, shape: null, number: 20 })),
];

/** What the number does, in the words people shout. */
export const POWERS: Readonly<Record<number, string>> = {
  1: "Hold on",
  2: "Pick two",
  5: "Pick three",
  8: "Suspension",
  14: "General market",
  20: "I need",
};

const HAND = 5;

export type LastCardState = Turned & {
  hands: Card[][];
  /** Face down. The next card is the last one. */
  market: Card[];
  /** Face up. The last one is on top. */
  pile: Card[];
  /** What somebody asked for with an "I need" card. */
  needed: Shape | null;
  /** Cards waiting for the person whose turn it is, unless they answer with the same number. */
  owed: number;
  /** The played cards have been put back in the market once already. The next time, the game ends. */
  reshuffled: boolean;
  /** Somebody who has just got down to one card, and must say so before the game goes on. */
  calling: number | null;
};

export function startLastCard(seats: number, first: number, rng?: Rng): LastCardState {
  const cards = shuffle(DECK, rng);
  const hands = Array.from({ length: seats }, () => cards.splice(0, HAND));
  // The first card on the table is a plain one, so nobody is punished before they have played.
  const opener = cards.findIndex((card) => !POWERS[card.number]);
  const pile = cards.splice(opener, 1);
  return {
    hands,
    market: cards,
    pile,
    needed: null,
    owed: 0,
    reshuffled: false,
    calling: null,
    turn: first,
    note: "",
    winner: null,
  };
}

export const topOf = ({ pile }: LastCardState) => pile.at(-1)!;

export function canPlay(state: LastCardState, card: Card): boolean {
  const top = topOf(state);
  if (state.owed) return card.number === top.number;
  if (card.shape === null) return true;
  if (state.needed) return card.shape === state.needed;
  return card.shape === top.shape || card.number === top.number;
}

/** Takes cards from the market. The first time it runs out, the played cards go back into it. */
function pick(state: LastCardState, seat: number, count: number, rng?: Rng): LastCardState {
  let market = [...state.market];
  let { pile, reshuffled } = state;
  const got: Card[] = [];
  while (got.length < count) {
    if (!market.length) {
      if (reshuffled || pile.length < 2)
        return countCards({ ...state, hands: give(state, seat, got), market });
      market = shuffle(pile.slice(0, -1), rng);
      pile = pile.slice(-1);
      reshuffled = true;
    }
    got.push(market.pop()!);
  }
  return { ...state, market, pile, reshuffled, hands: give(state, seat, got) };
}

const give = (state: LastCardState, seat: number, got: readonly Card[]) =>
  state.hands.map((hand, i) => (i === seat ? [...hand, ...got] : hand));

/** The market is finished for good, so the hand that is worth the least wins. */
function countCards(state: LastCardState): LastCardState {
  const values = state.hands.map(handValue);
  const least = Math.min(...values);
  const best = values.flatMap((value, seat) => (value === least ? [seat] : []));
  return {
    ...state,
    winner: best.length > 1 ? "draw" : best[0]!,
    note: "The market is finished. The lowest cards win.",
  };
}

const cards = (n: number) => `${n} ${n === 1 ? "card" : "cards"}`;
const handValue = (hand: readonly Card[]) =>
  hand.reduce((sum, { shape, number }) => sum + number * (shape === "star" ? 2 : 1), 0);

export function goToMarket(state: LastCardState, rng?: Rng): LastCardState {
  const { turn } = state;
  const after = pick(state, turn, state.owed || 1, rng);
  if (after.winner !== null) return after;
  return {
    ...after,
    owed: 0,
    turn: nextSeat(turn, state.hands.length),
    note: `{${turn}} picked ${cards(state.owed || 1)}.`,
  };
}

export function play(
  state: LastCardState,
  card: Card,
  need: Shape | null = null,
  rng?: Rng,
): LastCardState {
  const { turn } = state;
  const seats = state.hands.length;
  const hands = state.hands.map((hand, seat) =>
    seat === turn ? hand.filter((c) => c.id !== card.id) : hand,
  );
  let next: LastCardState = {
    ...state,
    hands,
    pile: [...state.pile, card],
    needed: card.shape === null ? need : null,
    owed: 0,
    calling: hands[turn]!.length === 1 ? turn : null,
    turn: nextSeat(turn, seats),
    note: `{${turn}} played ${card.shape} ${card.number}.`,
  };
  if (!hands[turn]!.length)
    return { ...next, winner: turn, note: `Check up! {${turn}} has no cards left!` };

  const after = `{${next.turn}}`;
  if (card.number === 1) {
    next = { ...next, turn, note: `Hold on! {${turn}} plays again.` };
  } else if (card.number === 2 || card.number === 5) {
    const owed = state.owed + (card.number === 2 ? 2 : 3);
    next = {
      ...next,
      owed,
      note: `${POWERS[card.number]}! ${after} must pick ${owed}, or answer with another ${card.number}.`,
    };
  } else if (card.number === 8) {
    next = {
      ...next,
      turn: nextSeat(turn, seats, 2),
      note: `Suspension! ${after} misses a turn.`,
    };
  } else if (card.number === 14) {
    for (let seat = 0; seat < seats && next.winner === null; seat++) {
      if (seat !== turn) next = pick(next, seat, 1, rng);
    }
    if (next.winner !== null) return next;
    next = {
      ...next,
      turn,
      note: `General market! Everybody else picked a card. {${turn}} plays again.`,
    };
  } else if (card.shape === null) {
    next = { ...next, note: `{${turn}} said: I need ${need}.` };
  }
  return next;
}

/** Two more cards for somebody who forgets to say it, as in the real game. */
export const FORGOT = 2;

/** Somebody with one card left has said "Last card", or has forgotten to. */
export function call(state: LastCardState, said: boolean, rng?: Rng): LastCardState {
  const { calling, owed, turn } = state;
  if (calling === null) return state;
  const next =
    owed && turn !== calling
      ? ` {${turn}} must pick ${owed}, or answer with another ${topOf(state).number}.`
      : "";
  if (said) {
    return { ...state, calling: null, note: `Last card! {${calling}} has one card left.${next}` };
  }
  const after = { ...pick(state, calling, FORGOT, rng), calling: null };
  return after.winner !== null
    ? after
    : {
        ...after,
        note: `{${calling}} forgot to say Last card, and picked ${FORGOT} cards.${next}`,
      };
}

const favourite = (hand: readonly Card[]): Shape => {
  const count = (shape: Shape) => hand.filter((c) => c.shape === shape).length;
  return SHAPES.reduce((best, shape) => (count(shape) > count(best) ? shape : best));
};

/** How the characters play. Null means they go to market. They never look at your cards. */
export function chooseCard(state: LastCardState): { card: Card; need: Shape | null } | null {
  const hand = state.hands[state.turn]!;
  const options = hand.filter((card) => canPlay(state, card));
  if (!options.length) return null;
  const hurry = state.hands.some((other, seat) => seat !== state.turn && other.length <= 2);
  const score = ({ shape, number }: Card) =>
    shape === null
      ? -10
      : (POWERS[number] ? (hurry ? 12 : 4) : 0) + hand.filter((c) => c.shape === shape).length;
  const card = options.reduce((best, option) => (score(option) > score(best) ? option : best));
  const rest = hand.filter((c) => c !== card);
  return { card, need: card.shape === null ? favourite(rest) : null };
}
