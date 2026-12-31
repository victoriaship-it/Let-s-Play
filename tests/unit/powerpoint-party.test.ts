import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { drawPrompt } from "@/core/content/prompts";
import { categories, prompts } from "@/games/powerpoint-party/content";
import {
  createPartyRound,
  finishParty,
  makeActs,
  pickSlideTypes,
  suggestPresenters,
} from "@/games/powerpoint-party/rules";
import { CLOSERS, OPENERS, SLIDE_TYPES, slidePrompts, slides } from "@/games/powerpoint-party/slides";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);
const settings = {
  inPairs: false,
  categories: [],
  excludedSubjects: [],
  prepareMs: 60_000,
  presentMs: 120_000,
};

describe("PowerPoint Party content", () => {
  it("has at least 100 different topics and 350 different slides", () => {
    expect(new Set(prompts.map((p) => p.text.toLowerCase())).size).toBeGreaterThanOrEqual(100);
    expect(new Set(prompts.map((p) => p.id)).size).toBe(prompts.length);
    expect(slides.length).toBeGreaterThanOrEqual(350);
    expect(new Set(slides.map((s) => s.title + ("body" in s ? s.body : ""))).size).toBe(slides.length);
    for (const slide of slides)
      if (slide.type === "photo")
        expect(existsSync(`public/products/${slide.photo}.webp`), slide.photo).toBe(true);
    expect(new Set(slides.map((s) => s.id)).size).toBe(slides.length);
    expect(categories).toHaveLength(12);
  });

  it("marks the religion and politics topics so they can be turned off", () => {
    const count = (subject: string) => prompts.filter((p) => p.subject === subject).length;
    expect([count("religion"), count("politics")]).toEqual([1, 3]);
  });

  it("has pie charts that add up to 100", () => {
    for (const slide of slides) {
      if (slide.type !== "fake-chart" || slide.chart !== "pie") continue;
      expect(slide.data.reduce((sum, [, value]) => sum + value, 0), slide.title).toBe(100);
    }
  });
});

describe("PowerPoint Party rounds", () => {
  it("puts every presenter in exactly one act", () => {
    for (const n of [2, 5, 6]) {
      for (const inPairs of [true, false]) {
        const acts = makeActs(ids(n), inPairs);
        expect(acts.flat().sort()).toEqual(ids(n));
        expect(acts).toHaveLength(inPairs ? Math.ceil(n / 2) : n);
      }
    }
  });

  it("suggests everyone in a small group and six in a big one", () => {
    expect(suggestPresenters(ids(9))).toHaveLength(9);
    expect(new Set(suggestPresenters(ids(14))).size).toBe(6);
  });

  it("gives five slides of five different types, with an opener first and a closer last", () => {
    for (let i = 0; i < 50; i++) {
      const types = pickSlideTypes(SLIDE_TYPES);
      expect(new Set(types).size).toBe(5);
      expect(OPENERS).toContain(types[0]);
      expect(CLOSERS).toContain(types[4]);
    }
  });

  it("does not repeat a slide for the first 24 presenters", () => {
    let used: string[] = [];
    const seen: string[] = [];
    for (let act = 0; act < 24; act++) {
      for (const type of pickSlideTypes(SLIDE_TYPES)) {
        const drawn = drawPrompt(slidePrompts, used, { categories: [type] })!;
        used = drawn.usedIds;
        seen.push(drawn.prompt.id);
      }
    }
    expect(new Set(seen).size).toBe(120);
  });

  it("adds up points across categories, pairs and ties", () => {
    const round = createPartyRound({ ...settings, inPairs: true }, [["a", "b"], ["c", "d"], ["e"]]);
    const { awards, phase } = finishParty(round, {
      Funniest: [0],
      "Most convincing": [0, 2],
      "Most unhinged": [1],
    });
    const total = (id: string) =>
      awards.filter((a) => a.playerId === id).reduce((sum, a) => sum + a.points, 0);
    expect(phase).toBe("result");
    expect(["a", "b", "c", "d", "e"].map(total)).toEqual([3, 3, 2, 2, 1]);
  });
});
