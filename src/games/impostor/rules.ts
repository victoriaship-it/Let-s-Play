import { shuffle, type Rng } from "@/core/random/random";
import type { Award } from "@/core/scoring/scoring";

export const DEFAULT_DISCUSSION_MS = 3 * 60_000;

export const defaultImpostorCount = (playerCount: number) => (playerCount >= 10 ? 2 : 1);
export const maxImpostorCount = (playerCount: number) => (playerCount >= 7 ? 2 : 1);

export function assignImpostors(
  playerIds: readonly string[],
  count: number,
  rng: Rng = Math.random,
): string[] {
  if (count < 1 || count > maxImpostorCount(playerIds.length)) {
    throw new RangeError(`${count} impostors is not allowed with ${playerIds.length} players`);
  }
  return shuffle(playerIds, rng).slice(0, count);
}

export type RoleView =
  | { role: "impostor"; category: string }
  | { role: "player"; category: string; word: string };

/** The only data a role screen should receive. An impostor's view never carries the word. */
export function getRoleView(
  playerId: string,
  impostorIds: readonly string[],
  secret: { word: string; category: string },
): RoleView {
  return impostorIds.includes(playerId)
    ? { role: "impostor", category: secret.category }
    : { role: "player", category: secret.category, word: secret.word };
}

export type ImpostorOutcome = { impostorId: string; caught: boolean; guessedWord: boolean };

/** Each impostor is scored separately. */
export function scoreImpostor(
  playerIds: readonly string[],
  outcomes: readonly ImpostorOutcome[],
): Award[] {
  const impostorIds = new Set(outcomes.map((o) => o.impostorId));
  return outcomes.flatMap(({ impostorId, caught, guessedWord }): Award[] => {
    if (!caught) return [{ playerId: impostorId, points: 2, reason: "Escaped as the impostor" }];
    const awards: Award[] = playerIds
      .filter((id) => !impostorIds.has(id))
      .map((playerId) => ({ playerId, points: 1, reason: "Caught an impostor" }));
    if (guessedWord) {
      awards.push({ playerId: impostorId, points: 1, reason: "Caught, but guessed the word" });
    }
    return awards;
  });
}
