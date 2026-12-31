import { nextSeat, type Turned } from "../board";

/*
 * Every piece counts its own steps: -1 is in the yard, 0 is its first square, 50 is the last one
 * everybody shares, 51 to 55 is its own coloured road and 56 is home.
 *
 * There are two dice, as people play it in Nigeria. Each number is a move of its own, so one piece
 * can take both, or two pieces can take one each.
 */
export const YARD = -1;
export const HOME = 56;
const SHARED = 51;
/** Shared squares where nobody can be caught: each colour's first square, and the stars. */
const SAFE = [0, 8, 13, 21, 26, 34, 39, 47];

export type LudoState = Turned & {
  pieces: number[][];
  /** What the two dice showed. */
  rolled: number[];
  /** The numbers that still have to be played. */
  left: number[];
  /** Whether the same person rolls again after this. */
  again: boolean;
};
export type LudoMove = { piece: number; by: number };

/** The corner each seat plays from, going round the board. Two people sit across from each other. */
export const cornersFor = (seats: number) => (seats === 2 ? [3, 1] : [3, 0, 1, 2].slice(0, seats));

export const startLudo = (seats: number, first: number, quick: boolean): LudoState => ({
  pieces: Array.from({ length: seats }, () => Array<number>(quick ? 2 : 4).fill(YARD)),
  turn: first,
  rolled: [6, 6],
  left: [],
  again: false,
  note: "",
  winner: null,
});

/** A game that was saved when Ludo had one dice carries on with two, from the next roll. */
export const withTwoDice = (state: LudoState): LudoState =>
  state.left ? state : { ...state, rolled: [6, 6], left: [], again: false };

/** The square on the shared road, or null in the yard, on the coloured road and at home. */
export const sharedSquare = (corner: number, steps: number) =>
  steps >= 0 && steps < SHARED ? (corner * 13 + steps) % 52 : null;
export const isSafe = (square: number) => SAFE.includes(square);

export const landing = (steps: number, by: number) =>
  steps === YARD ? (by === 6 ? 0 : null) : steps + by <= HOME ? steps + by : null;

/** Everything that can be done. Two pieces on the same square are the same choice, listed once. */
export function options({ pieces, turn, left }: LudoState): LudoMove[] {
  const mine = pieces[turn]!;
  return [...new Set(left)].flatMap((by) =>
    mine.flatMap((steps, piece) =>
      landing(steps, by) !== null && mine.indexOf(steps) === piece ? [{ piece, by }] : [],
    ),
  );
}

export function roll(state: LudoState, rolled: number[]): LudoState {
  const next = {
    ...state,
    rolled,
    left: rolled,
    again: rolled.every((n) => n === 6),
    note: `{${state.turn}} rolled ${rolled.join(" and ")}.`,
  };
  return options(next).length ? next : { ...next, note: `${next.note} Nothing can move.` };
}

/** Ends this roll. Numbers that nobody can use are lost. */
export const finish = (state: LudoState): LudoState => ({
  ...state,
  turn: state.again ? state.turn : nextSeat(state.turn, state.pieces.length),
  left: [],
  again: false,
});

/** Who is sent back by this move. */
export function caught(state: LudoState, { piece, by }: LudoMove): [seat: number, piece: number][] {
  const { pieces, turn } = state;
  const corners = cornersFor(pieces.length);
  const square = sharedSquare(corners[turn]!, landing(pieces[turn]![piece]!, by)!);
  if (square === null || isSafe(square)) return [];
  return pieces.flatMap((theirs, seat) =>
    seat === turn
      ? []
      : theirs.flatMap((steps, other): [number, number][] =>
          sharedSquare(corners[seat]!, steps) === square ? [[seat, other]] : [],
        ),
  );
}

export function move(state: LudoState, { piece, by }: LudoMove): LudoState {
  const { turn, left } = state;
  const to = landing(state.pieces[turn]![piece]!, by)!;
  const sentBack = caught(state, { piece, by });
  const pieces = state.pieces.map((all, seat) =>
    all.map((steps, i) =>
      seat === turn && i === piece
        ? to
        : sentBack.some(([s, p]) => s === seat && p === i)
          ? YARD
          : steps,
    ),
  );
  if (pieces[turn]!.every((steps) => steps === HOME)) {
    return {
      ...state,
      pieces,
      left: [],
      winner: turn,
      note: `{${turn}} is home with every piece.`,
    };
  }
  const used = left.indexOf(by);
  const next: LudoState = {
    ...state,
    pieces,
    left: left.filter((_, i) => i !== used),
    again: state.again || sentBack.length > 0 || to === HOME,
  };
  const what = sentBack.length
    ? `{${turn}} sent {${sentBack[0]![0]}} back to the start!`
    : to === HOME
      ? `{${turn}} brought one home.`
      : `{${turn}} played ${by}.`;
  if (next.left.length) {
    const more = options(next).length ? "" : ` Nothing can use the ${next.left[0]}.`;
    return { ...next, note: what + more };
  }
  return finish({ ...next, note: next.again ? `${what} One more roll.` : what });
}

/** How the characters play: catch people, get home, stay out of danger, and otherwise run. */
export function chooseMove(state: LudoState): LudoMove {
  const { pieces, turn } = state;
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
  const score = (choice: LudoMove) => {
    const from = pieces[turn]![choice.piece]!;
    const to = landing(from, choice.by)!;
    return (
      caught(state, choice).length * 60 +
      (to === HOME ? 50 : 0) +
      (from === YARD ? 40 : 0) +
      (danger(from) - danger(to)) * 25 +
      to / 4
    );
  };
  return options(state).reduce((best, choice) => (score(choice) > score(best) ? choice : best));
}
