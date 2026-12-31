import { nextSeat, type Turned } from "../board";

export const LAST = 100;
export const LADDERS: Readonly<Record<number, number>> = {
  4: 23,
  10: 31,
  20: 42,
  29: 53,
  46: 65,
  51: 71,
  63: 84,
};
export const SNAKES: Readonly<Record<number, number>> = {
  36: 6,
  47: 26,
  57: 38,
  88: 52,
  95: 75,
  99: 62,
};

export type SnakesState = Turned & { at: number[]; die: number | null };

/** Everybody waits beside the board, on square 0. */
export const startSnakes = (seats: number, first: number): SnakesState => ({
  at: Array<number>(seats).fill(0),
  turn: first,
  die: null,
  note: "",
  winner: null,
});

export const roll = (state: SnakesState, die: number): SnakesState => ({
  ...state,
  die,
  note: `{${state.turn}} rolled ${die}.`,
});

/** Every square the piece touches, ending with the slide or the climb. Too big a roll stays put. */
export function pathOf({ at, turn, die }: SnakesState): number[] {
  const from = at[turn]!;
  if (from + die! > LAST) return [];
  const steps = Array.from({ length: die! }, (_, i) => from + i + 1);
  const jump = LADDERS[from + die!] ?? SNAKES[from + die!];
  return jump ? [...steps, jump] : steps;
}

export function move(state: SnakesState): SnakesState {
  const { turn, die } = state;
  const path = pathOf(state);
  const to = path.at(-1) ?? state.at[turn]!;
  const foot = state.at[turn]! + die!;
  const next = { ...state, at: state.at.map((n, seat) => (seat === turn ? to : n)), die: null };
  if (to === LAST) return { ...next, winner: turn, note: `{${turn}} reached 100!` };
  const what = !path.length
    ? `{${turn}} needs exactly ${LAST - to} to finish.`
    : LADDERS[foot]
      ? `{${turn}} climbed from ${foot} to ${to}!`
      : SNAKES[foot]
        ? `A snake took {${turn}} from ${foot} down to ${to}.`
        : `{${turn}} is on ${to}.`;
  return die === 6
    ? { ...next, note: `${what} A 6 means one more roll.` }
    : { ...next, turn: nextSeat(turn, state.at.length), note: what };
}
