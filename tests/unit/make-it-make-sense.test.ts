import { describe, expect, it } from "vitest";
import { getSlide, prompts, slides, slidesFor } from "@/games/make-it-make-sense/decks";

describe("Make It Make Sense content", () => {
  it("has 24 topics with five slides each, opening with a title and closing with a demand", () => {
    expect(prompts).toHaveLength(24);
    for (const { id, text } of prompts) {
      const types = slidesFor(id).map((slide) => slide.type);
      expect(types, text).toHaveLength(5);
      expect([types[0], types[4]], text).toEqual(["dramatic-title", "closing-demand"]);
      expect(new Set(types).size, text).toBe(5);
    }
  });

  it("gives each topic the slides written for it", () => {
    const slipper = prompts.find((topic) => topic.text.includes("slipper"))!;
    expect(slidesFor(slipper.id)[4]!.title).toContain("Remove your slippers");
    const promotion = prompts.at(-1)!;
    expect(slidesFor(promotion.id)[4]!.title).toContain("Promote me");
  });

  it("has a different id for every slide, and pie charts that add up to 100", () => {
    expect(new Set(slides.map((slide) => slide.id)).size).toBe(120);
    for (const slide of slides) {
      expect(getSlide(slide.id)).toBe(slide);
      if (slide.type !== "fake-chart" || slide.chart !== "pie") continue;
      expect(
        slide.data.reduce((sum, [, value]) => sum + value, 0),
        slide.title,
      ).toBe(100);
    }
  });
});
