/** Returns a number from 0 (inclusive) to 1 (exclusive). Tests pass a seeded one. */
export type Rng = () => number;

/** Fisher-Yates. Returns a new array. */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

export function pickRandom<T>(items: readonly T[], rng: Rng = Math.random): T | undefined {
  return items[Math.floor(rng() * items.length)];
}

export function createId(): string {
  // randomUUID only exists on https and localhost, so a phone on http://192.168.x.x lacks it.
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}
