import { existsSync } from "node:fs";
import { expect, it } from "vitest";
import { prompts } from "@/games/pitch-me/content";
import { PHOTOS } from "@/games/pitch-me/photos";

it("has a photo for every product, and none left over", () => {
  expect(Object.keys(PHOTOS).sort()).toEqual(prompts.map((prompt) => prompt.text).sort());
});

it("only uses photos we may share, and says who took them", () => {
  for (const photo of Object.values(PHOTOS)) {
    expect(existsSync(`public${photo.src}`), photo.src).toBe(true);
    expect(photo.licence).toMatch(/^(CC0|Public domain|CC BY(-SA)? [\d.]+)/);
    expect(photo.by.length, photo.title).toBeGreaterThan(1);
    expect(photo.page).toMatch(/^https:\/\/commons\.wikimedia\.org\//);
  }
});
