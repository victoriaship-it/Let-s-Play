import { createId } from "../random/random";
import type { Look, Player } from "../types";
import { pickLook, sameLook } from "./looks";

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 20;
export const MAX_NAME_LENGTH = 24;

export type NameProblem = "blank" | "duplicate" | "too-long" | "full";

export const NAME_PROBLEM_MESSAGES: Record<NameProblem, string> = {
  blank: "Type a name first.",
  duplicate: "That name is taken. Add an initial or a nickname.",
  "too-long": `Keep names to ${MAX_NAME_LENGTH} characters or fewer.`,
  full: `That's the full house: ${MAX_PLAYERS} players is the most we can take.`,
};

export const cleanName = (name: string) => name.trim().replace(/\s+/g, " ");

export const longestWord = (name: string) => Math.max(...name.split(" ").map((w) => w.length));

const sameName = (a: string, b: string) =>
  cleanName(a).toLocaleLowerCase() === cleanName(b).toLocaleLowerCase();

export const activePlayers = (players: readonly Player[]) => players.filter((p) => p.active);

export function checkName(
  name: string,
  players: readonly Player[],
  ignoreId?: string,
): NameProblem | null {
  const cleaned = cleanName(name);
  if (!cleaned) return "blank";
  if (cleaned.length > MAX_NAME_LENGTH) return "too-long";
  if (activePlayers(players).some((p) => p.id !== ignoreId && sameName(p.name, cleaned))) {
    return "duplicate";
  }
  return null;
}

type Result = { players: Player[]; problem: NameProblem | null };

export function addPlayer(players: Player[], name: string): Result {
  const problem = activePlayers(players).length >= MAX_PLAYERS ? "full" : checkName(name, players);
  if (problem) return { players, problem };

  // Someone who left and came back keeps their score.
  const returning = players.find((p) => !p.active && sameName(p.name, name));
  const taken = activePlayers(players).flatMap((p) => p.look ?? []);
  if (returning) {
    const { look } = returning;
    const kept = look && !taken.some((other) => sameLook(other, look)) ? look : pickLook(taken);
    return {
      players: players.map((p) => (p.id === returning.id ? { ...p, active: true, look: kept } : p)),
      problem: null,
    };
  }
  return {
    players: [
      ...players,
      { id: createId(), name: cleanName(name), active: true, look: pickLook(taken) },
    ],
    problem: null,
  };
}

export function renamePlayer(players: Player[], id: string, name: string): Result {
  const problem = checkName(name, players, id);
  if (problem) return { players, problem };
  return {
    players: players.map((p) => (p.id === id ? { ...p, name: cleanName(name) } : p)),
    problem: null,
  };
}

/** Changes somebody's character, unless another person here already looks exactly like that. */
export function changeLook(players: Player[], id: string, look: Look): Player[] {
  const taken = activePlayers(players).some((p) => p.id !== id && p.look && sameLook(p.look, look));
  return taken ? players : players.map((p) => (p.id === id ? { ...p, look } : p));
}

/** Players are deactivated, not deleted, so their score events still have an owner. */
export const removePlayer = (players: Player[], id: string): Player[] =>
  players.map((p) => (p.id === id ? { ...p, active: false } : p));

/**
 * Tops the list up to `total` active players with the lowest free "Player N" names. The name of
 * somebody who left is not free, because whoever got it would also get their points.
 */
export function addNumberedPlayers(players: Player[], total: number): Player[] {
  const target = Math.min(total, MAX_PLAYERS);
  let result = players;
  for (let n = 1; activePlayers(result).length < target; n++) {
    const name = `Player ${n}`;
    if (result.some((p) => !p.active && sameName(p.name, name))) continue;
    result = addPlayer(result, name).players;
  }
  return result;
}
