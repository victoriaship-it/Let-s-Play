import { describe, expect, it } from "vitest";
import { existsSync } from "node:fs";
import { getSlide, prompts, slides, slidesFor } from "@/games/make-it-make-sense/decks";
import { CLOSERS, OPENERS } from "@/games/powerpoint-party/slides";

describe("Make It Make Sense content", () => {
  it("has 48 topics with five different kinds of slide each, that open and close well", () => {
    expect(prompts).toHaveLength(48);
    for (const { id, text } of prompts) {
      const types = slidesFor(id).map((slide) => slide.type);
      expect(types, text).toHaveLength(5);
      expect(OPENERS, text).toContain(types[0]);
      expect(CLOSERS, text).toContain(types[4]);
      expect(new Set(types).size, text).toBe(5);
    }
  });

  it("gives each topic the slides written for it", () => {
    const slipper = prompts.find((topic) => topic.text.includes("slipper"))!;
    expect(slidesFor(slipper.id)[4]!.title).toContain("Take off your slippers");
    const bathroom = prompts.at(-1)!;
    expect(slidesFor(bathroom.id)[0]!.title).toContain("bucket");
  });

  it("has a different id for every slide, and pie charts that add up to 100", () => {
    expect(new Set(slides.map((slide) => slide.id)).size).toBe(240);
    // No line is used twice, so two topics never show the same slide.
    expect(new Set(slides.map((slide) => slide.title)).size).toBe(240);
    for (const slide of slides) {
      if (slide.type === "photo")
        expect(existsSync(`public/products/${slide.photo}.webp`), slide.photo).toBe(true);
      expect(getSlide(slide.id)).toBe(slide);
      if (slide.type !== "fake-chart" || slide.chart !== "pie") continue;
      expect(
        slide.data.reduce((sum, [, value]) => sum + value, 0),
        slide.title,
      ).toBe(100);
    }
  });
});
