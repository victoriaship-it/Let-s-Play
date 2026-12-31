import { shuffle } from "../random/random";
import type { Face, Look, Outfit, Player } from "../types";

/** Every face a player can have, in the order the picker shows them. Auntie is the host. */
export const FACES: readonly Face[] = [
  "tolu",
  "bayo",
  "chidinma",
  "sola",
  "emeka",
  "halima",
  "kunle",
  "ngozi",
  "musa",
  "kemi",
  "dayo",
  "mama",
];
export const OUTFIT_NAMES: readonly Outfit[] = ["coral", "sun", "aqua", "plum"];

export const sameLook = (a: Look, b: Look) => a.face === b.face && a.outfit === b.outfit;

export const lookOf = (player?: Player): Look => player?.look ?? { face: "tolu", outfit: "coral" };

/** A look nobody here has. New faces come first, and a face is only used again when all are taken. */
export function pickLook(taken: readonly Look[]): Look {
  const uses = (face: Face) => taken.filter((look) => look.face === face).length;
  const fewest = Math.min(...FACES.map(uses));
  const face = shuffle(FACES.filter((f) => uses(f) === fewest))[0]!;
  const free = OUTFIT_NAMES.filter((outfit) => !taken.some((l) => sameLook(l, { face, outfit })));
  return { face, outfit: shuffle(free.length ? free : OUTFIT_NAMES)[0]! };
}

/** Gives a character to everybody who has none, such as people saved before there were characters. */
export function dressPlayers(players: readonly Player[]): Player[] {
  const taken = players.flatMap((p) => (p.active && p.look ? [p.look] : []));
  return players.map((player) => {
    if (player.look) return player;
    const look = pickLook(taken);
    if (player.active) taken.push(look);
    return { ...player, look };
  });
}
