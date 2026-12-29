/**
 * Names like Oluwadamilola are long. This shrinks big type until
 * the longest word fits the page, instead of cutting a name in two.
 */
export function fitText(text: string, largest: string, inset = "2rem") {
  const longest = Math.max(1, ...text.split(/\s+/).map((word) => [...word.normalize("NFC")].length));
  return {
    fontSize: `clamp(1.25rem, calc((min(100vw, 56rem) - ${inset}) / ${(longest * 0.74).toFixed(2)}), ${largest})`,
  };
}
