import { describe, expect, it } from "vitest";
import type { Award } from "@/core/scoring/scoring";
import type { Team } from "@/core/types";
import { getActor, scoreCharades } from "@/games/charades/rules";
import { assignSides, scoreDebate } from "@/games/debate-arena/rules";
import {
  assignImpostors,
  defaultImpostorCount,
  getRoleView,
  scoreImpostor,
} from "@/games/impostor/rules";
import { scoreCategory } from "@/games/powerpoint-party/rules";
import { games, whyUnavailable } from "@/games/registry";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);
const totals = (awards: Award[]) =>
  awards.reduce<Record<string, number>>((sum, a) => {
    sum[a.playerId] = (sum[a.playerId] ?? 0) + a.points;
    return sum;
  }, {});

describe("Impostor", () => {
  it("assigns exactly the chosen number of different impostors", () => {
    for (let n = 3; n <= 20; n++) {
      const count = defaultImpostorCount(n);
      expect(count).toBe(n >= 10 ? 2 : 1);
      expect(new Set(assignImpostors(ids(n), count)).size).toBe(count);
    }
    expect(assignImpostors(ids(7), 2)).toHaveLength(2);
    expect(() => assignImpostors(ids(6), 2)).toThrow(RangeError);
  });

  it("never gives the impostor the word", () => {
    const secret = { word: "Jollof", category: "Food" };
    expect(JSON.stringify(getRoleView("p1", ["p1"], secret))).not.toContain("Jollof");
    expect(getRoleView("p0", ["p1"], secret)).toMatchObject({ word: "Jollof" });
  });

  it("scores caught, escaped and guessed", () => {
    const one = (caught: boolean, guessedWord = false) =>
      totals(scoreImpostor(ids(3), [{ impostorId: "p0", caught, guessedWord }]));
    expect(one(true)).toEqual({ p1: 1, p2: 1 });
    expect(one(true, true)).toEqual({ p0: 1, p1: 1, p2: 1 });
    expect(one(false)).toEqual({ p0: 2 });
  });

  it("scores two impostors separately", () => {
    const result = scoreImpostor(ids(4), [
      { impostorId: "p0", caught: true, guessedWord: false },
      { impostorId: "p1", caught: false, guessedWord: false },
    ]);
    expect(totals(result)).toEqual({ p1: 2, p2: 1, p3: 1 });
  });
});

describe("PowerPoint Party", () => {
  it("gives a winner 2, ties 1 each, and both people in a pair", () => {
    expect(totals(scoreCategory("Funniest", [["a"]]))).toEqual({ a: 2 });
    expect(totals(scoreCategory("Funniest", [["a", "b"]]))).toEqual({ a: 2, b: 2 });
    expect(totals(scoreCategory("Funniest", [["a"], ["b", "c"]]))).toEqual({ a: 1, b: 1, c: 1 });
  });
});

describe("Charades", () => {
  const teams: Team[] = [
    { id: "t1", name: "Team 1", playerIds: ["a", "b"] },
    { id: "t2", name: "Team 2", playerIds: ["c", "d", "e"] },
  ];

  it("gives the winning team 2 each, or 1 each on a tie", () => {
    expect(totals(scoreCharades(teams, { t1: 3, t2: 1 }))).toEqual({ a: 2, b: 2 });
    expect(totals(scoreCharades(teams, { t1: 2, t2: 2 }))).toEqual({ a: 1, b: 1, c: 1, d: 1, e: 1 });
    expect(scoreCharades(teams, {})).toEqual([]);
  });

  it("lets everyone act once before anyone acts twice", () => {
    expect([0, 1, 2, 3].map((turn) => getActor(teams[1]!, turn))).toEqual(["c", "d", "e", "c"]);
  });
});

describe("Debate Arena", () => {
  it("fills both sides with different people and leaves a voter", () => {
    const sides = assignSides(ids(5), 2);
    expect(new Set([...sides.for, ...sides.against]).size).toBe(4);
    expect(() => assignSides(ids(4), 2)).toThrow(RangeError);
  });

  it("scores a win and a tie", () => {
    const sides = { for: ["a"], against: ["b"] };
    expect(totals(scoreDebate(sides, "against"))).toEqual({ b: 2 });
    expect(totals(scoreDebate(sides, "tie"))).toEqual({ a: 1, b: 1 });
  });
});

describe("registry", () => {
  it("lists eight games with unique prompt ids", () => {
    expect(games).toHaveLength(8);
    const promptIds = games.flatMap((g) => g.prompts.map((p) => p.id));
    expect(new Set(promptIds).size).toBe(promptIds.length);
  });

  it("explains why a game can't start", () => {
    const charades = games.find((g) => g.definition.id === "charades")!.definition;
    expect(whyUnavailable(charades, 3)).toBe("Needs 1 more player");
    expect(whyUnavailable(charades, 4)).toBeNull();
  });
});
