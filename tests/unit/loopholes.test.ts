import { describe, expect, it } from "vitest";
import { addNumberedPlayers, removePlayer } from "@/core/players/players";
import { createScoreEvents, lastChange } from "@/core/scoring/scoring";
import { switchGame } from "@/core/session/session";
import { teamsNow } from "@/core/teams/teams";
import { createPartyRound, withoutLeavers } from "@/games/powerpoint-party/rules";
import { createTurnRound, endTurn, reopenTurn } from "@/games/turns/rules";

describe("switching games", () => {
  const family = { gameId: "family-meeting", phase: "vote", state: { a: 1 } } as const;
  const impostor = { gameId: "impostor", phase: "deal", state: { b: 2 } } as const;

  it("keeps the unfinished game and gives it back", () => {
    const there = switchGame({ currentGame: family, pausedGames: {} }, impostor);
    expect(there).toEqual({ currentGame: impostor, pausedGames: { "family-meeting": family } });
    expect(switchGame(there, family)).toEqual({
      currentGame: family,
      pausedGames: { impostor },
    });
  });

  it("does not keep a finished game", () => {
    const over = { ...family, phase: "result" };
    expect(switchGame({ currentGame: over, pausedGames: {} }, impostor).pausedGames).toEqual({});
  });
});

describe("changing the result of a turn", () => {
  it("takes back only that turn's points", () => {
    const won = (points: number) => [{ playerId: "a", points, reason: "won" }];
    const settings = { categories: [], talkMs: 1 };
    const one = endTurn({ ...createTurnRound(settings, ["a", "b"]), phase: "vote" }, won(2));
    const two = endTurn({ ...one, turn: 1, phase: "vote" }, won(3));
    const again = reopenTurn(two, "vote");
    expect([again.phase, again.awards, again.turnAwards]).toEqual(["vote", won(2), []]);
    expect(endTurn(again, []).awards).toEqual(won(2));
  });
});

describe("people who leave", () => {
  it("drops them from acts that are still to come, but not from finished ones", () => {
    const settings = {
      inPairs: true,
      categories: [],
      excludedSubjects: [],
      prepareMs: 1,
      presentMs: 1,
    };
    const round = createPartyRound(settings, [["a", "b"], ["c", "d"], ["e"]]);
    expect(withoutLeavers(round, ["b", "c"]).acts).toEqual([["b"], ["c"]]);
    const later = { ...round, phase: "applause" as const, actIndex: 0 };
    expect(withoutLeavers(later, ["b", "c"]).acts).toEqual([["a", "b"], ["c"]]);
  });

  it("puts a newcomer in the smallest team, and never leaves a team empty", () => {
    const team = (id: string, ...playerIds: string[]) => ({ id, name: id, playerIds });
    const teams = [team("1", "a", "b"), team("2", "c", "d", "e")];
    const members = (activeIds: string[]) => teamsNow(teams, activeIds).map((t) => t.playerIds);
    expect(members(["a", "c", "d", "e", "new"])).toEqual([
      ["a", "new"],
      ["c", "d", "e"],
    ]);
    expect(members(["c", "d", "e"])).toEqual([["e"], ["c", "d"]]);
    expect(members(["a", "b", "c", "d", "e"])).toEqual(teams.map((t) => t.playerIds));
  });

  it("never reuses the number of somebody who left", () => {
    const three = addNumberedPlayers([], 3);
    const names = addNumberedPlayers(removePlayer(three, three[1]!.id), 3)
      .filter((p) => p.active)
      .map((p) => p.name);
    expect(names).toEqual(["Player 1", "Player 3", "Player 4"]);
  });
});

it("says what an undo would take back", () => {
  const win = (playerId: string, reason: string) => ({ playerId, points: 2, reason });
  const events = [
    ...createScoreEvents([win("a", "old")], "impostor"),
    ...createScoreEvents([win("a", "x"), win("b", "y"), win("a", "z")], "charades"),
  ];
  expect(lastChange(events)).toEqual([
    { playerId: "a", points: 4, reasons: ["x", "z"] },
    { playerId: "b", points: 2, reasons: ["y"] },
  ]);
});
