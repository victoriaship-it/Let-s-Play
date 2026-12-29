import { describe, expect, it } from "vitest";
import { filterPrompts } from "@/core/content/prompts";
import { shuffleTeams } from "@/core/teams/teams";
import * as charades from "@/games/charades/content";
import {
  confirmTurn,
  createCharades,
  endTurn,
  getTurn,
  maxTeams,
  teamsAreValid,
  type CharadesSettings,
} from "@/games/charades/rules";
import * as debate from "@/games/debate-arena/content";
import {
  createDebate,
  finishDebate,
  getSpeeches,
  maxSideSize,
  type DebateSettings,
} from "@/games/debate-arena/rules";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);

describe.each([
  ["Debate Arena", debate],
  ["Charades", charades],
])("%s content", (_, { prompts }) => {
  it("has at least 100 different prompts", () => {
    expect(new Set(prompts.map((p) => p.text.toLowerCase())).size).toBeGreaterThanOrEqual(100);
    expect(new Set(prompts.map((p) => p.id)).size).toBe(prompts.length);
  });
});

describe("Debate Arena rounds", () => {
  const settings: DebateSettings = {
    sideSize: 2,
    categories: [],
    excludedSubjects: [],
    prepareMs: 60_000,
    speakMs: 90_000,
    rebuttalMs: 45_000,
  };

  it("drops every religion and politics topic when both are off", () => {
    const left = filterPrompts(debate.prompts, { excludedSubjects: ["religion", "politics"] });
    expect(left.some((p) => p.category === "Religion" || p.category === "Politics")).toBe(false);
  });

  it("always leaves someone to vote", () => {
    expect([3, 4, 5, 6, 7, 20].map(maxSideSize)).toEqual([1, 1, 2, 2, 3, 3]);
  });

  it("alternates sides, with or without rebuttals", () => {
    expect(getSpeeches(settings).map((s) => [s.side, s.ms])).toEqual([
      ["for", 90_000],
      ["against", 90_000],
      ["for", 45_000],
      ["against", 45_000],
    ]);
    expect(getSpeeches({ ...settings, rebuttalMs: 0 })).toHaveLength(2);
  });

  it("gives 2 points to everyone on the winning side", () => {
    const round = createDebate(settings, "Soup is a drink", ids(5));
    const done = finishDebate(round, "against");
    expect(done.awards.map((a) => [a.playerId, a.points])).toEqual(
      round.sides.against.map((id) => [id, 2]),
    );
  });
});

describe("Charades rounds", () => {
  const settings: CharadesSettings = {
    categories: [],
    difficulties: [],
    excludedSubjects: [],
    turnMs: 60_000,
    turnsPerTeam: 3,
    sound: true,
  };

  it("needs two people in every team", () => {
    expect([3, 4, 6, 20].map(maxTeams)).toEqual([1, 2, 3, 4]);
    expect(teamsAreValid(shuffleTeams(ids(5), 2))).toBe(true);
    expect(teamsAreValid([{ id: "a", name: "A", playerIds: ["x"] }])).toBe(false);
  });

  it("gives every team the same turns, and everyone acts before anyone repeats", () => {
    let round = createCharades(settings, shuffleTeams(ids(5), 2));
    const actors: Record<string, string[]> = {};
    while (round.phase !== "result") {
      const { team, actorId } = getTurn(round);
      (actors[team.id] ??= []).push(actorId);
      round = confirmTurn(endTurn({ ...round, prompt: "Goat" }));
    }
    for (const team of round.teams) {
      expect(actors[team.id]).toHaveLength(3);
      expect(new Set(actors[team.id]!.slice(0, team.playerIds.length)).size).toBe(
        team.playerIds.length,
      );
    }
    expect(round.awards).toEqual([]);
  });

  it("keeps the last prompt as a miss that can be corrected", () => {
    const round = createCharades({ ...settings, turnsPerTeam: 1 }, shuffleTeams(ids(4), 2));
    const ended = endTurn({ ...round, prompt: "Goat", attempts: [{ text: "Crab", correct: true }] });
    expect(ended.attempts).toEqual([
      { text: "Crab", correct: true },
      { text: "Goat", correct: false },
    ]);
    const second = confirmTurn(ended);
    expect(second).toMatchObject({ phase: "ready", turn: 1, attempts: [] });
    const done = confirmTurn(endTurn({ ...second, prompt: "Lion" }));
    expect(done.awards.map((a) => a.points)).toEqual([2, 2]);
    expect(done.awards.map((a) => a.playerId)).toEqual(round.teams[0]!.playerIds);
  });
});
