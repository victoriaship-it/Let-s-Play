import { nextSeat, type Turned } from "../board";

/*
 * Every piece counts its own steps: -1 is in the yard, 0 is its first square, 50 is the last one
 * everybody shares, 51 to 55 is its own coloured road and 56 is home.
 */
export const YARD = -1;
export const HOME = 56;
const SHARED = 51;
/** Shared squares where nobody can be caught: each colour's first square, and the stars. */
const SAFE = [0, 8, 13, 21, 26, 34, 39, 47];

export type LudoState = Turned & { pieces: number[][]; die: number | null; sixes: number };

/** The corner each seat plays from, going round the board. Two people sit across from each other. */
export const cornersFor = (seats: number) => (seats === 2 ? [3, 1] : [3, 0, 1, 2].slice(0, seats));

export const startLudo = (seats: number, first: number, quick: boolean): LudoState => ({
  pieces: Array.from({ length: seats }, () => Array<number>(quick ? 2 : 4).fill(YARD)),
  turn: first,
  die: null,
  sixes: 0,
  note: "",
  winner: null,
});

/** The square on the shared road, or null in the yard, on the coloured road and at home. */
export const sharedSquare = (corner: number, steps: number) =>
  steps >= 0 && steps < SHARED ? (corner * 13 + steps) % 52 : null;
export const isSafe = (square: number) => SAFE.includes(square);

export const landing = (steps: number, die: number) =>
  steps === YARD ? (die === 6 ? 0 : null) : steps + die <= HOME ? steps + die : null;

/** The pieces that can move. Two on the same square are the same choice, so only one is listed. */
export function movable({ pieces, turn, die }: LudoState): number[] {
  if (die === null) return [];
  const mine = pieces[turn]!;
  return mine.flatMap((steps, piece) =>
    landing(steps, die) !== null && mine.indexOf(steps) === piece ? [piece] : [],
  );
}

export function roll(state: LudoState, die: number): LudoState {
  const sixes = die === 6 ? state.sixes + 1 : 0;
  if (sixes === 3) {
    return {
      ...pass(state),
      note: `{${state.turn}} rolled three sixes in a row. Too much. Turn over.`,
    };
  }
  const next = { ...state, die, sixes, note: `{${state.turn}} rolled ${die}.` };
  return movable(next).length ? next : { ...next, note: `${next.note} Nothing can move.` };
}

export const pass = (state: LudoState): LudoState => ({
  ...state,
  turn: nextSeat(state.turn, state.pieces.length),
  die: null,
  sixes: 0,
});

/** Who is sent back if this piece moves. */
export function caught(state: LudoState, piece: number): [seat: number, piece: number][] {
  const { pieces, turn, die } = state;
  const corners = cornersFor(pieces.length);
  const to = landing(pieces[turn]![piece]!, die!)!;
  const square = sharedSquare(corners[turn]!, to);
  if (square === null || isSafe(square)) return [];
  return pieces.flatMap((theirs, seat) =>
    seat === turn
      ? []
      : theirs.flatMap((steps, other): [number, number][] =>
          sharedSquare(corners[seat]!, steps) === square ? [[seat, other]] : [],
        ),
  );
}

export function move(state: LudoState, piece: number): LudoState {
  const { turn, die } = state;
  const to = landing(state.pieces[turn]![piece]!, die!)!;
  const sentBack = caught(state, piece);
  const pieces = state.pieces.map((all, seat) =>
    all.map((steps, i) =>
      seat === turn && i === piece
        ? to
        : sentBack.some(([s, p]) => s === seat && p === i)
          ? YARD
          : steps,
    ),
  );
  const next = { ...state, pieces, die: null };
  if (pieces[turn]!.every((steps) => steps === HOME)) {
    return { ...next, winner: turn, note: `{${turn}} is home with every piece.` };
  }
  const again = die === 6 || sentBack.length > 0 || to === HOME;
  const note = sentBack.length
    ? `{${turn}} sent {${sentBack[0]![0]}} back to the start! One more roll.`
    : to === HOME
      ? `{${turn}} brought one home. One more roll.`
      : die === 6
        ? `{${turn}} rolled 6, so one more roll.`
        : state.note;
  return again ? { ...next, note } : { ...pass(next), note };
}

/** How the characters play: catch people, get home, stay out of danger, and otherwise run. */
export function chooseMove(state: LudoState): number {
  const { pieces, turn, die } = state;
  const corners = cornersFor(pieces.length);
  const danger = (steps: number) => {
    const square = sharedSquare(corners[turn]!, steps);
    if (square === null || isSafe(square)) return 0;
    return pieces.flatMap((theirs, seat) =>
      seat === turn
        ? []
        : theirs.filter((their) => {
            const from = sharedSquare(corners[seat]!, their);
            const gap = from === null ? 0 : (square - from + 52) % 52;
            return gap >= 1 && gap <= 6 && their + gap < SHARED;
          }),
    ).length;
  };
  const score = (piece: number) => {
    const from = pieces[turn]![piece]!;
    const to = landing(from, die!)!;
    return (
      caught(state, piece).length * 60 +
      (to === HOME ? 50 : 0) +
      (from === YARD ? 40 : 0) +
      (danger(from) - danger(to)) * 25 +
      to / 4
    );
  };
  return movable(state).reduce((best, piece) => (score(piece) > score(best) ? piece : best));
}
