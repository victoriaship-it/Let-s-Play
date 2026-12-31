import type { Turned } from "../board";

/*
 * Holes 0 to 5 belong to seat 0 and 6 to 11 to seat 1. Seeds are shared out in that order, which
 * goes round the board anticlockwise.
 */
export const HOLES = 12;
export const SEEDS = 48;
/** With this many turns and nothing captured, nobody is getting anywhere. */
const QUIET_LIMIT = 60;

export type AyoState = Turned & { holes: number[]; won: [number, number]; quiet: number };

export const startAyo = (first: number): AyoState => ({
  holes: Array<number>(HOLES).fill(4),
  won: [0, 0],
  quiet: 0,
  turn: first,
  note: "",
  winner: null,
});

export const ownerOf = (hole: number) => (hole < 6 ? 0 : 1);
export const holesOf = (seat: number) => [0, 1, 2, 3, 4, 5].map((i) => seat * 6 + i);
const sideTotal = (holes: readonly number[], seat: number) =>
  holesOf(seat).reduce((sum, hole) => sum + holes[hole]!, 0);

/** The holes the seeds fall into, in order. The hole they came from is skipped. */
export function sowPath(holes: readonly number[], from: number): number[] {
  const path: number[] = [];
  for (let i = from + 1; path.length < holes[from]!; i++) {
    if (i % HOLES !== from) path.push(i % HOLES);
  }
  return path;
}

type Sown = { holes: number[]; taken: number[] };

export function sow(before: readonly number[], from: number): Sown {
  const holes = [...before];
  const path = sowPath(before, from);
  holes[from] = 0;
  for (const hole of path) holes[hole]!++;

  const me = ownerOf(from);
  const taken: number[] = [];
  for (let hole = path.at(-1)!; hole >= 0; hole--) {
    if (ownerOf(hole) === me || (holes[hole] !== 2 && holes[hole] !== 3)) break;
    taken.push(hole);
  }
  // Taking everything would leave the other person with nothing to play, so nothing is taken.
  const total = taken.reduce((sum, hole) => sum + holes[hole]!, 0);
  return total > 0 && total === sideTotal(holes, 1 - me) ? { holes, taken: [] } : { holes, taken };
}

/** Somebody whose side is empty must be given seeds, if that is possible. */
export function movable({ holes, turn }: Pick<AyoState, "holes" | "turn">): number[] {
  const mine = holesOf(turn).filter((hole) => holes[hole]! > 0);
  if (sideTotal(holes, 1 - turn) > 0) return mine;
  return mine.filter((hole) => sideTotal(sow(holes, hole).holes, 1 - turn) > 0);
}

export function move(state: AyoState, from: number): AyoState {
  const { turn } = state;
  const { holes, taken } = sow(state.holes, from);
  const count = taken.reduce((sum, hole) => sum + holes[hole]!, 0);
  for (const hole of taken) holes[hole] = 0;
  const won: [number, number] = [...state.won];
  won[turn as 0 | 1] += count;
  const next: AyoState = {
    ...state,
    holes,
    won,
    quiet: count ? 0 : state.quiet + 1,
    turn: 1 - turn,
    note: count ? `{${turn}} captured ${count} seeds!` : "",
  };
  if (won[turn]! > SEEDS / 2) return { ...next, winner: turn };
  if (movable(next).length && next.quiet < QUIET_LIMIT) return next;

  // Nobody can carry on, so each person keeps the seeds on their own side.
  const total = [won[0] + sideTotal(holes, 0), won[1] + sideTotal(holes, 1)] as [number, number];
  return {
    ...next,
    holes: Array<number>(HOLES).fill(0),
    won: total,
    winner: total[0] === total[1] ? "draw" : total[0] > total[1] ? 0 : 1,
    note: "No more moves. Each person kept the seeds on their own side.",
  };
}

/** Looks a few turns ahead. Good enough to be annoying, but it can be beaten. */
export function chooseMove(state: AyoState, depth = 4): number {
  const me = state.turn;
  const value = (now: AyoState, left: number): number => {
    const lead = now.won[me]! - now.won[1 - me]!;
    if (now.winner !== null || left === 0) return lead;
    const values = movable(now).map((hole) => value(move(now, hole), left - 1));
    return now.turn === me ? Math.max(...values) : Math.min(...values);
  };
  const options = movable(state).map((hole) => ({ hole, value: value(move(state, hole), depth) }));
  return options.reduce((best, option) => (option.value > best.value ? option : best)).hole;
}
