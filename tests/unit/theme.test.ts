import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles/globals.css", "utf8");
const colour = (name: string) => new RegExp(`--${name}: (#\\w{6})`).exec(css)![1]!;

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

describe("colours", () => {
  it.each([
    ["ink", "paper"],
    ["ink", "accent"],
    ["ink", "coral"],
    ["ink", "sun"],
    ["ink", "aqua"],
    ["ink", "lilac"],
    ["plum", "paper"],
    ["plum", "sun-pale"],
    ["primary", "paper"],
    ["primary", "surface"],
    ["primary", "sun-pale"],
    ["accent", "primary"],
    ["surface", "plum"],
  ])("%s is easy to read on %s", (text, background) => {
    const [light, dark] = [luminance(colour(text)), luminance(colour(background))].sort(
      (a, b) => b - a,
    );
    expect((light! + 0.05) / (dark! + 0.05)).toBeGreaterThanOrEqual(4.5);
  });
});
