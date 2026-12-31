import { describe, expect, it } from "vitest";
import * as family from "@/games/family-meeting/content";
import { scoreExcuse } from "@/games/family-meeting/rules";
import * as pitch from "@/games/pitch-me/content";
import { scorePitch } from "@/games/pitch-me/rules";
import * as voices from "@/games/say-it-like/content";
import { makeOptions, scoreReading } from "@/games/say-it-like/rules";
import { createTurnRound, endTurn, playerAfter } from "@/games/turns/rules";

const settings = { categories: [], talkMs: 60_000 };

describe("the content of the turn games", () => {
  it.each([
    ["products", pitch.prompts, 60],
    ["secret reasons", pitch.reasons, 30],
    ["offences", family.prompts, 48],
    ["strange words", family.words, 70],
    ["characters", voices.prompts, 40],
    ["sentences", voices.sentences, 30],
  ])("has enough different %s", (_, list, least) => {
    expect(new Set(list.map((prompt) => prompt.id)).size).toBe(list.length);
    expect(new Set(list.map((prompt) => prompt.text.toLowerCase())).size).toBeGreaterThanOrEqual(
      least,
    );
  });
});

describe("taking turns", () => {
  it("gives everybody exactly one turn", () => {
    const { order } = createTurnRound(settings, ["a", "b", "c", "d"]);
    expect([...order].sort()).toEqual(["a", "b", "c", "d"]);
  });

  it("adds a turn's points once, even after a double tap", () => {
    const won = [{ playerId: "a", points: 2, reason: "Won" }];
    const once = endTurn(createTurnRound(settings, ["a", "b", "c"]), won);
    expect(endTurn(once, won).awards).toEqual(won);
    const next = endTurn({ ...once, phase: "vote" }, won);
    expect(next.awards).toHaveLength(2);
    expect(next.turnAwards).toHaveLength(1);
  });

  it("goes back to the first player after the last", () => {
    expect(playerAfter(["a", "b", "c"], "c")).toBe("a");
  });
});

describe("points", () => {
  it("pays most for finding the buyer's secret, and nothing without a sale", () => {
    const points = (sale: "secret" | "charm" | "none") =>
      scorePitch("a", sale).reduce((sum, award) => sum + award.points, 0);
    expect([points("secret"), points("charm"), points("none")]).toEqual([3, 2, 0]);
  });

  it("rewards all three words even when the family says guilty", () => {
    const points = (freed: boolean, all: boolean) =>
      scoreExcuse("a", freed, all).reduce((sum, award) => sum + award.points, 0);
    expect([
      points(true, true),
      points(true, false),
      points(false, true),
      points(false, false),
    ]).toEqual([3, 2, 1, 0]);
  });

  it("rewards the reader once and everybody who got it together, or nobody", () => {
    expect(scoreReading("a", ["b"]).map((award) => award.playerId)).toEqual(["a", "b"]);
    expect(
      scoreReading("a", ["b", "c", "d"]).map((award) => [award.playerId, award.points]),
    ).toEqual(["a", "b", "c", "d"].map((id) => [id, 1]));
    expect(scoreReading("a", [])).toEqual([]);
  });
});

describe("Say It Like choices", () => {
  it("always hides the answer among six different characters", () => {
    const everybody = voices.prompts.map((prompt) => prompt.text);
    const places = new Set<number>();
    for (const answer of everybody) {
      const options = makeOptions(answer, everybody);
      expect(new Set(options).size).toBe(6);
      expect(options).toContain(answer);
      places.add(options.indexOf(answer));
    }
    expect(places.size).toBeGreaterThan(1);
  });
});
