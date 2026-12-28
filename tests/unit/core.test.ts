import { describe, expect, it, vi } from "vitest";
import { drawPrompt, filterPrompts } from "@/core/content/prompts";
import {
  activePlayers,
  addNumberedPlayers,
  addPlayer,
  MAX_PLAYERS,
  removePlayer,
  renamePlayer,
} from "@/core/players/players";
import { shuffle } from "@/core/random/random";
import { getNightAwards } from "@/core/scoring/awards";
import { correctScore, createScoreEvents, getStandings, totalFor, undoLast } from "@/core/scoring/scoring";
import { createSession, migrateSession } from "@/core/session/session";
import { createSafeStorage } from "@/core/session/storage";
import { movePlayer, shuffleTeams } from "@/core/teams/teams";
import { createTimer, formatTime, getRemaining, pauseTimer, restartTimer, startTimer } from "@/core/timer/timer";
import type { Player, Prompt } from "@/core/types";

const ids = (n: number) => Array.from({ length: n }, (_, i) => `p${i}`);
const people = (...names: string[]): Player[] =>
  names.map((name) => ({ id: name.toLowerCase(), name, active: true }));

describe("shuffle", () => {
  it("keeps every item and leaves the original alone", () => {
    const input = ids(20);
    expect(shuffle(input).sort()).toEqual([...input].sort());
    expect(input).toEqual(ids(20));
  });

  it("is fair: every order of three turns up about equally", () => {
    const counts = new Map<string, number>();
    for (let i = 0; i < 12_000; i++) {
      const key = shuffle(["a", "b", "c"]).join("");
      counts.set(key, (counts.get(key) ?? 0) + 1);
    }
    expect(counts.size).toBe(6);
    // Expected 2000 each; 250 is about six standard deviations.
    for (const count of counts.values()) expect(Math.abs(count - 2000)).toBeLessThan(250);
  });
});

describe("players", () => {
  it("rejects blank names and flags duplicates whatever the case", () => {
    const players = people("Tolu");
    expect(addPlayer(players, "   ").problem).toBe("blank");
    expect(addPlayer(players, " tOLU ").problem).toBe("duplicate");
    expect(addPlayer(players, "Ada").players).toHaveLength(2);
  });

  it("lets someone fix their own name but not take another", () => {
    const players = people("Tolu", "Ada");
    expect(renamePlayer(players, "tolu", "TOLU").problem).toBeNull();
    expect(renamePlayer(players, "tolu", "ada").problem).toBe("duplicate");
  });

  it("brings a returning player back with the same id", () => {
    const left = removePlayer(people("Tolu", "Ada"), "tolu");
    expect(activePlayers(left)).toHaveLength(1);
    const back = addPlayer(left, "tolu").players;
    expect(back).toHaveLength(2);
    expect(activePlayers(back).map((p) => p.id)).toContain("tolu");
  });

  it("numbers players around names already taken, up to the limit", () => {
    const names = addNumberedPlayers(people("Ada", "Player 2"), 4).map((p) => p.name);
    expect(names).toEqual(["Ada", "Player 2", "Player 1", "Player 3"]);
    const full = addNumberedPlayers([], 99);
    expect(full).toHaveLength(MAX_PLAYERS);
    expect(addPlayer(full, "Late Lola").problem).toBe("full");
  });
});

describe("teams", () => {
  it("never differ by more than one after a shuffle", () => {
    for (let players = 3; players <= 20; players++) {
      for (let count = 2; count <= Math.min(4, players); count++) {
        const teams = shuffleTeams(ids(players), count);
        const sizes = teams.map((t) => t.playerIds.length);
        expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThanOrEqual(1);
        expect(teams.flatMap((t) => t.playerIds).sort()).toEqual(ids(players).sort());
      }
    }
  });

  it("moves a player by hand without copying or losing anyone", () => {
    const teams = shuffleTeams(ids(6), 2);
    const mover = teams[0]!.playerIds[0]!;
    const moved = movePlayer(teams, mover, teams[1]!.id);
    expect(moved.map((t) => t.playerIds.length)).toEqual([2, 4]);
    expect(moved.flatMap((t) => t.playerIds).sort()).toEqual(ids(6));
    expect(movePlayer(teams, mover, "no-such-team")).toEqual(teams);
  });
});

describe("scoring", () => {
  const players = people("Ada", "Bayo", "Chi");
  const round = createScoreEvents(
    [
      { playerId: "ada", points: 1, reason: "x" },
      { playerId: "bayo", points: 1, reason: "x" },
    ],
    "impostor",
  );

  it("undoes a whole round at once, then the one before", () => {
    const next = [...round, ...createScoreEvents([{ playerId: "chi", points: 2, reason: "x" }], "charades")];
    expect(undoLast(next)).toEqual(round);
    expect(undoLast(round)).toEqual([]);
    expect(undoLast([])).toEqual([]);
  });

  it("corrects a score, and the correction can be undone", () => {
    const fixed = correctScore(round, "ada", 5);
    expect(totalFor(fixed, "ada")).toBe(5);
    expect(totalFor(undoLast(fixed), "ada")).toBe(1);
    expect(correctScore(round, "ada", 1)).toHaveLength(round.length);
  });

  it("shares a rank between tied players", () => {
    expect(getStandings(players, round).map((s) => s.rank)).toEqual([1, 1, 3]);
  });

  it("keeps someone who left on the board only if they scored", () => {
    const left = players.map((p) => ({ ...p, active: false }));
    expect(getStandings(left, round).map((s) => s.player.name)).toEqual(["Ada", "Bayo"]);
  });

  it("gives at least three awards after any game", () => {
    expect(getNightAwards(players, round).length).toBeGreaterThanOrEqual(3);
    expect(getNightAwards(players, [])).toEqual([]);
  });
});

describe("prompts", () => {
  const prompts: Prompt[] = [
    { id: "a", text: "a", category: "food", difficulty: "easy" },
    { id: "b", text: "b", category: "food", difficulty: "hard" },
    { id: "c", text: "c", category: "life", subject: "religion" },
    { id: "d", text: "d", category: "life", subject: "politics" },
  ];

  it("never draws a subject that is turned off", () => {
    let used: string[] = [];
    for (let i = 0; i < 100; i++) {
      const drawn = drawPrompt(prompts, used, { excludedSubjects: ["religion"] })!;
      expect(drawn.prompt.subject).not.toBe("religion");
      used = drawn.usedIds;
    }
  });

  it("does not repeat until the set runs out, then starts again without a double", () => {
    let used: string[] = [];
    const seen: string[] = [];
    for (let i = 0; i < 8; i++) {
      const drawn = drawPrompt(prompts, used)!;
      seen.push(drawn.prompt.id);
      used = drawn.usedIds;
    }
    expect(new Set(seen.slice(0, 4)).size).toBe(4);
    expect(new Set(seen.slice(4)).size).toBe(4);
    expect(seen[4]).not.toBe(seen[3]);
  });

  it("restarting one category leaves the others marked as used", () => {
    const drawn = drawPrompt(prompts, ["c", "a", "b"], { categories: ["food"] })!;
    expect(drawn.usedIds).toContain("c");
  });

  it("filters by difficulty and returns null when nothing fits", () => {
    expect(filterPrompts(prompts, { difficulties: ["easy"] }).map((p) => p.id)).toEqual(["a"]);
    expect(drawPrompt(prompts, [], { categories: ["sports"] })).toBeNull();
  });
});

describe("timer", () => {
  it("works from an end time, so a long gap is counted", () => {
    const timer = startTimer(createTimer(60_000), 1_000);
    expect(getRemaining(timer, 31_000)).toBe(30_000);
    expect(getRemaining(timer, 999_000)).toBe(0);
  });

  it("pauses, resumes and restarts", () => {
    const paused = pauseTimer(startTimer(createTimer(60_000), 0), 20_000);
    expect(getRemaining(paused, 500_000)).toBe(40_000);
    const resumed = startTimer(paused, 500_000);
    expect(getRemaining(resumed, 510_000)).toBe(30_000);
    expect(getRemaining(restartTimer(resumed), 510_000)).toBe(60_000);
  });

  it("formats the time left", () => {
    expect([formatTime(120_000), formatTime(59_001), formatTime(0)]).toEqual(["2:00", "1:00", "0:00"]);
  });
});

describe("saving", () => {
  it("repairs missing or broken saved data", () => {
    expect(migrateSession(null)).toEqual(createSession());
    expect(migrateSession({ players: people("Ada"), usedPromptIds: { impostor: ["x"] } })).toMatchObject({
      players: people("Ada"),
      scoreEvents: [],
      usedPromptIds: { impostor: ["x"], charades: [] },
    });
  });

  it("carries on in memory and warns when storage is blocked", () => {
    const onBlocked = vi.fn();
    const storage = createSafeStorage(() => {
      throw new Error("SecurityError");
    }, onBlocked);
    storage.setItem("k", "v");
    expect(storage.getItem("k")).toBe("v");
    expect(onBlocked).toHaveBeenCalled();
  });
});
