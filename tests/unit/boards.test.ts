import { describe, expect, it } from "vitest";
import type { Rng } from "@/core/random/random";
import { rollDie } from "@/boards/board";
import * as ayo from "@/boards/ayo/rules";
import * as cards from "@/boards/last-card/rules";
import words from "@/core/sound/words.json";
import * as ludo from "@/boards/ludo/rules";
import * as snakes from "@/boards/snakes/rules";

/** The same "random" numbers every time, so a failure can be repeated. */
function seeded(seed: number): Rng {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("Ludo", () => {
  const table = (pieces: number[][], left: number[] = []): ludo.LudoState => ({
    ...ludo.startLudo(pieces.length, 0, false),
    pieces,
    rolled: left,
    left,
  });

  it("needs a 6 on one dice to leave the yard, and never adds them up", () => {
    const start = ludo.startLudo(2, 0, false);
    expect(ludo.options(ludo.roll(start, [4, 2]))).toEqual([]);
    const six = ludo.roll(start, [3, 6]);
    expect(ludo.options(six)).toEqual([{ piece: 0, by: 6 }]);
    const out = ludo.move(six, { piece: 0, by: 6 });
    expect(out).toMatchObject({ turn: 0, left: [3] });
    // The same piece may take the other number too, and then the turn is over.
    const on = ludo.move(out, { piece: 0, by: 3 });
    expect(on.pieces[0]).toEqual([3, -1, -1, -1]);
    expect(on).toMatchObject({ turn: 1, left: [] });
  });

  it("lets two pieces take one number each, in any order", () => {
    const state = table([[5, 20], [0]], [2, 4]);
    expect(ludo.options(state)).toHaveLength(4);
    const next = ludo.move(ludo.move(state, { piece: 1, by: 4 }), { piece: 0, by: 2 });
    expect(next.pieces[0]).toEqual([7, 24]);
    expect(next.turn).toBe(1);
  });

  it("rolls again after two sixes, but not after one", () => {
    const start = ludo.startLudo(2, 0, false);
    let state = ludo.roll(start, [6, 6]);
    state = ludo.move(state, { piece: 0, by: 6 });
    state = ludo.move(state, { piece: 1, by: 6 });
    expect(state).toMatchObject({ turn: 0, left: [], again: false });
    expect(state.pieces[0]).toEqual([0, 0, -1, -1]);
    expect(ludo.finish(ludo.roll(start, [1, 2]))).toMatchObject({ turn: 1, left: [] });
  });

  it("loses a number that no piece can use", () => {
    const state = ludo.move(table([[52, 56], [0]], [3, 4]), { piece: 0, by: 3 });
    expect(ludo.options(state)).toEqual([]);
    expect(state.note).toContain("Nothing can use the 4");
    expect(ludo.finish(state)).toMatchObject({ turn: 1, left: [] });
  });

  it("sends somebody back, but not from a safe square", () => {
    // Seats 0 and 1 are 26 squares apart.
    const hit = ludo.move(
      table(
        [
          [1, -1],
          [30, -1],
        ],
        [3],
      ),
      { piece: 0, by: 3 },
    );
    expect(hit.pieces).toEqual([
      [4, -1],
      [-1, -1],
    ]);
    expect(hit.turn).toBe(0);
    const safe = ludo.move(
      table(
        [
          [5, -1],
          [34, -1],
        ],
        [3],
      ),
      { piece: 0, by: 3 },
    );
    expect(safe.pieces).toEqual([
      [8, -1],
      [34, -1],
    ]);
    expect(safe.turn).toBe(1);
  });

  it("needs the exact number to get home, and everybody home wins", () => {
    expect(ludo.options(table([[54, 56], [0]], [3]))).toEqual([]);
    expect(ludo.move(table([[54, 56], [0]], [2, 5]), { piece: 0, by: 2 }).winner).toBe(0);
  });

  it("carries on with a game that was saved with one dice", () => {
    const old = { pieces: [[4], [-1]], turn: 1, die: 3, sixes: 1, note: "", winner: null };
    const now = ludo.withTwoDice(old as unknown as ludo.LudoState);
    expect(now).toMatchObject({ pieces: [[4], [-1]], turn: 1, left: [], again: false });
  });

  it.each([2, 3, 4])("always finishes with %i seats", (seats) => {
    for (let seed = 0; seed < 40; seed++) {
      const rng = seeded(seed);
      let state = ludo.startLudo(seats, seed % seats, seed % 2 === 0);
      for (let i = 0; state.winner === null; i++) {
        expect(i).toBeLessThan(5000);
        if (!state.left.length) state = ludo.roll(state, [rollDie(rng), rollDie(rng)]);
        else if (!ludo.options(state).length) state = ludo.finish(state);
        else state = ludo.move(state, ludo.chooseMove(state));
        for (const steps of state.pieces.flat()) {
          expect(steps).toBeGreaterThanOrEqual(-1);
          expect(steps).toBeLessThanOrEqual(56);
        }
      }
    }
  });
});

describe("Snakes and Ladders", () => {
  const at = (squares: number[], die: number) => ({
    ...snakes.startSnakes(2, 0),
    at: squares,
    die,
  });

  it("climbs ladders, slides down snakes and needs the exact number", () => {
    expect(snakes.move(at([1, 0], 3)).at[0]).toBe(23);
    expect(snakes.move(at([35, 0], 1)).at[0]).toBe(6);
    expect(snakes.move(at([97, 0], 5))).toMatchObject({ at: [97, 0], turn: 1, winner: null });
    expect(snakes.move(at([97, 0], 3)).winner).toBe(0);
    expect(snakes.move(at([6, 0], 6)).turn).toBe(0);
  });

  it("has ladders that go up, snakes that go down, and no square with two of them", () => {
    const ladders = Object.entries(snakes.LADDERS).map(([a, b]) => [Number(a), b] as const);
    const slides = Object.entries(snakes.SNAKES).map(([a, b]) => [Number(a), b] as const);
    for (const [from, to] of ladders) expect(to).toBeGreaterThan(from);
    for (const [from, to] of slides) expect(to).toBeLessThan(from);
    const ends = [...ladders, ...slides].flat();
    expect(new Set(ends).size).toBe(ends.length);
  });
});

describe("Ayo", () => {
  const table = (holes: number[], turn = 0): ayo.AyoState => ({ ...ayo.startAyo(turn), holes });

  it("shares seeds one by one and skips the hole they came from", () => {
    expect(ayo.sow(ayo.startAyo(0).holes, 2).holes).toEqual([4, 4, 0, 5, 5, 5, 5, 4, 4, 4, 4, 4]);
    const big = ayo.sow([12, 0, 0, 0, 0, 0, 5, 5, 5, 5, 5, 5], 0).holes;
    expect(big[0]).toBe(0);
    expect(big[1]).toBe(2);
  });

  it("captures twos and threes backwards, only on the other side", () => {
    const next = ayo.move(table([0, 0, 0, 0, 1, 3, 1, 2, 1, 4, 4, 4]), 5);
    expect(next.won).toEqual([7, 0]);
    expect(next.holes.slice(6)).toEqual([0, 0, 0, 4, 4, 4]);
  });

  it("does not take everything the other person has", () => {
    const next = ayo.move(table([5, 0, 0, 0, 0, 2, 1, 1, 0, 0, 0, 0]), 5);
    expect(next.won).toEqual([0, 0]);
  });

  it("must feed somebody who has nothing", () => {
    expect(ayo.movable(table([1, 0, 0, 0, 0, 2, 0, 0, 0, 0, 0, 0]))).toEqual([5]);
  });

  it("always finishes, and never loses a seed", () => {
    for (let seed = 0; seed < 60; seed++) {
      const rng = seeded(seed);
      let state = ayo.startAyo(seed % 2);
      for (let i = 0; state.winner === null; i++) {
        expect(i).toBeLessThan(2000);
        const options = ayo.movable(state);
        const hole =
          state.turn === 0 && seed < 6
            ? ayo.chooseMove(state, 2)
            : options[Math.floor(rng() * options.length)]!;
        state = ayo.move(state, hole);
        const all = [...state.holes, ...state.won].reduce((a, b) => a + b, 0);
        expect(all).toBe(ayo.SEEDS);
      }
    }
  });
});

describe("Last Card", () => {
  const card = (id: string) => cards.DECK.find((c) => c.id === id)!;
  const table = (hands: string[][], top: string, more: Partial<cards.LastCardState> = {}) => ({
    ...cards.startLastCard(hands.length, 0, seeded(1)),
    hands: hands.map((hand) => hand.map(card)),
    pile: [card(top)],
    market: ["star-1", "star-2", "star-3", "star-4", "star-5", "star-7"].map(card),
    ...more,
  });

  it("has 54 different cards and a plain first card", () => {
    expect(new Set(cards.DECK.map((c) => c.id)).size).toBe(54);
    for (let seed = 0; seed < 30; seed++) {
      const start = cards.startLastCard(4, 0, seeded(seed));
      expect(cards.POWERS[cards.topOf(start).number]).toBeUndefined();
      expect(start.hands.map((h) => h.length)).toEqual([5, 5, 5, 5]);
    }
  });

  it("matches the shape or the number, and I need changes the shape", () => {
    const state = table([["circle-3", "square-7", "cross-10", "need-1"], ["star-8"]], "circle-7");
    expect(state.hands[0]!.map((c) => cards.canPlay(state, c))).toEqual([true, true, false, true]);
    const next = cards.play(state, card("need-1"), "cross");
    expect(cards.canPlay(next, card("cross-1"))).toBe(true);
    expect(cards.canPlay(next, card("circle-7"))).toBe(false);
  });

  it("lets pick two be passed on, and it adds up", () => {
    let state = table([["circle-2", "star-8"], ["square-2", "star-8"], ["circle-3"]], "circle-7");
    state = cards.play(state, card("circle-2"));
    expect(state).toMatchObject({ turn: 1, owed: 2 });
    expect(cards.canPlay(state, card("circle-3"))).toBe(false);
    state = cards.play(state, card("square-2"));
    expect(state).toMatchObject({ turn: 2, owed: 4 });
    state = cards.goToMarket(state);
    expect(state.hands[2]).toHaveLength(5);
    expect(state).toMatchObject({ turn: 0, owed: 0 });
  });

  it("knows hold on, suspension and general market", () => {
    const hands = [["circle-1", "circle-8", "circle-14", "circle-3"], ["star-8"], ["star-7"]];
    const state = table(hands, "circle-7");
    expect(cards.play(state, card("circle-1")).turn).toBe(0);
    expect(cards.play(state, card("circle-8")).turn).toBe(2);
    const market = cards.play(state, card("circle-14"));
    expect(market.turn).toBe(0);
    expect(market.hands.map((h) => h.length)).toEqual([3, 2, 2]);
  });

  it("is won by whoever has no cards, even with a special one", () => {
    expect(
      cards.play(table([["circle-14"], ["star-8"]], "circle-7"), card("circle-14")).winner,
    ).toBe(0);
  });

  it("makes people say Last card, or pick two", () => {
    const state = cards.play(
      table(
        [
          ["circle-2", "star-8"],
          ["circle-3", "cross-3"],
        ],
        "circle-7",
      ),
      card("circle-2"),
    );
    expect(state).toMatchObject({ calling: 0, turn: 1, owed: 2 });
    const said = cards.call(state, true);
    expect(said).toMatchObject({ calling: null, turn: 1, owed: 2 });
    expect(said.hands[0]).toHaveLength(1);
    const forgot = cards.call(state, false);
    expect(forgot).toMatchObject({ calling: null, turn: 1, owed: 2 });
    expect(forgot.hands[0]).toHaveLength(3);
    // Nobody has to say it with two cards left, or with none.
    const more = table([["circle-3", "star-8", "star-7"], ["circle-4"]], "circle-7");
    expect(cards.play(more, card("circle-3")).calling).toBeNull();
    expect(
      cards.play(table([["circle-3"], ["star-8"]], "circle-7"), card("circle-3")),
    ).toMatchObject({ calling: null, winner: 0 });
  });

  it.each([2, 3, 4])("always finishes with %i seats, and never loses a card", (seats) => {
    for (let seed = 0; seed < 60; seed++) {
      const rng = seeded(seed);
      let state = cards.startLastCard(seats, seed % seats, rng);
      for (let i = 0; state.winner === null; i++) {
        expect(i).toBeLessThan(5000);
        const choice = cards.chooseCard(state);
        if (choice) expect(cards.canPlay(state, choice.card)).toBe(true);
        state = choice
          ? cards.play(state, choice.card, choice.need, rng)
          : cards.goToMarket(state, rng);
        if (state.winner === null) state = cards.call(state, rng() > 0.2, rng);
        const all = [...state.hands.flat(), ...state.market, ...state.pile].map((c) => c.id);
        expect(new Set(all).size).toBe(54);
        expect(all).toHaveLength(54);
      }
    }
  });
});

describe("the shouts in Last Card", () => {
  it("are all recorded, one after another", () => {
    const shouts = [
      "Last card!",
      ...Object.values(cards.POWERS).flatMap((power) => (power === "I need" ? [] : [`${power}!`])),
      ...cards.SHAPES.map((shape) => `I need ${shape}!`),
    ];
    expect(Object.keys(words).sort()).toEqual(shouts.sort());
    let end = 0;
    for (const [from, length] of Object.values(words) as [number, number][]) {
      expect(from).toBeGreaterThan(end + 0.2);
      expect(length).toBeGreaterThan(0.4);
      end = from + length;
    }
  });
});
