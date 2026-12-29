import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles/globals.css", "utf8");
const ink = /--ink: (#\w{6})/.exec(css)![1]!;

function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
}

describe("colours", () => {
  const pairs = [...css.matchAll(/--(paper|surface|accent): (#\w{6})/g)];
  it("covers the house and all four games", () => expect(pairs).toHaveLength(15));
  it.each(pairs.map((m) => [m[1], m[2]!]))("text is easy to read on %s %s", (_, colour) => {
    expect((luminance(colour) + 0.05) / (luminance(ink) + 0.05)).toBeGreaterThanOrEqual(6);
  });
});
