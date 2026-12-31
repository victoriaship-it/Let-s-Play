import { describe, expect, it } from "vitest";
import { dressPlayers, FACES } from "@/core/players/looks";
import {
  activePlayers,
  addNumberedPlayers,
  addPlayer,
  changeLook,
  removePlayer,
} from "@/core/players/players";
import { migrateSession } from "@/core/session/session";
import type { Player } from "@/core/types";

const looks = (players: Player[]) =>
  activePlayers(players).map((p) => `${p.look!.face} ${p.look!.outfit}`);

describe("characters", () => {
  it("gives a full house different looks, and different faces while there are enough", () => {
    for (let i = 0; i < 50; i++) {
      const players = addNumberedPlayers([], 20);
      expect(new Set(looks(players)).size).toBe(20);
      const faces = players.slice(0, FACES.length).map((p) => p.look!.face);
      expect(new Set(faces).size).toBe(FACES.length);
    }
  });

  it("dresses people who were saved before there were characters", () => {
    const old = ["Ada", "Tolu"].map((name) => ({ id: name, name, active: true }));
    expect(new Set(looks(migrateSession({ players: old }).players)).size).toBe(2);
    const dressed = dressPlayers(old);
    expect(dressPlayers(dressed)).toEqual(dressed);
  });

  it("does not let two people look the same, also when somebody comes back", () => {
    const players = addNumberedPlayers([], 3);
    const [one, two] = players as [Player, Player];
    expect(changeLook(players, one.id, two.look!)).toBe(players);

    const left = changeLook(removePlayer(players, two.id), one.id, two.look!);
    expect(left.find((p) => p.id === one.id)!.look).toEqual(two.look);
    const back = addPlayer(left, two.name).players;
    expect(new Set(looks(back)).size).toBe(3);
  });
});
