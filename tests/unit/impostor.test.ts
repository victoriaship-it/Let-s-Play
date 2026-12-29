import { describe, expect, it } from "vitest";
import { filterPrompts } from "@/core/content/prompts";
import { categories, prompts } from "@/games/impostor/content";
import {
  canReveal,
  caughtImpostors,
  createRound,
  finishRound,
  type ImpostorSettings,
} from "@/games/impostor/rules";

const settings: ImpostorSettings = {
  categories: [],
  difficulties: [],
  excludedSubjects: [],
  impostorCount: 2,
  discussionMs: 180_000,
};
const ids = Array.from({ length: 10 }, (_, i) => `p${i}`);
const newRound = () => createRound(ids, { word: "Suya", category: "Food" }, settings);

describe("Impostor words", () => {
  it("has at least 100 different words, and every category has every level", () => {
    expect(new Set(prompts.map((p) => p.text.toLowerCase())).size).toBeGreaterThanOrEqual(100);
    expect(new Set(prompts.map((p) => p.id)).size).toBe(prompts.length);
    for (const category of categories) {
      for (const level of ["easy", "medium", "hard"] as const) {
        expect(filterPrompts(prompts, { categories: [category], difficulties: [level] })).not.toEqual([]);
      }
    }
  });

  it("drops religion and politics when they are turned off", () => {
    const left = filterPrompts(prompts, { excludedSubjects: ["religion", "politics"] });
    const texts = left.map((p) => p.text);
    for (const word of ["Pastor", "Choir", "Politician"]) expect(texts).not.toContain(word);
  });
});

describe("Impostor round", () => {
  it("does not favour or avoid the impostor for the first clue", () => {
    let impostorStarts = 0;
    for (let i = 0; i < 5_000; i++) {
      const round = newRound();
      if (round.impostorIds.includes(round.firstClueId)) impostorStarts++;
    }
    // 2 of 10 players, so about 1000. 150 is more than five standard deviations.
    expect(Math.abs(impostorStarts - 1_000)).toBeLessThan(150);
  });

  it("needs a full vote, unless the repeat vote ties again", () => {
    const round = newRound();
    expect([0, 1, 2].map((n) => canReveal(round, n))).toEqual([false, false, true]);
    expect([0, 1, 2, 3].map((n) => canReveal({ ...round, tieBreak: true }, n))).toEqual([
      true,
      true,
      true,
      false,
    ]);
  });

  it("scores one caught impostor who guesses and one who escapes", () => {
    const round = newRound();
    const [caught, escaped] = round.impostorIds as [string, string];
    const voted = { ...round, accusedIds: [caught] };
    expect(caughtImpostors(voted)).toEqual([caught]);
    const done = finishRound(voted, [caught]);
    expect(done.phase).toBe("result");
    const pointsFor = (id: string) =>
      done.awards.filter((a) => a.playerId === id).reduce((sum, a) => sum + a.points, 0);
    expect(pointsFor(caught)).toBe(1);
    expect(pointsFor(escaped)).toBe(2);
    for (const id of ids.filter((i) => !round.impostorIds.includes(i))) expect(pointsFor(id)).toBe(1);
  });
});
