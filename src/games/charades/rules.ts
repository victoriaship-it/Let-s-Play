import type { Award } from "@/core/scoring/scoring";
import type { Team } from "@/core/types";

export const DEFAULT_TURN_MS = 60_000;

/** Works through the whole team before anyone acts a second time. */
export const getActor = (team: Team, turnIndex: number): string | undefined =>
  team.playerIds[turnIndex % team.playerIds.length];

/** Winning team members get 2 points each, or 1 each if teams tie for first. */
export function scoreCharades(
  teams: readonly Team[],
  correctByTeam: Readonly<Record<string, number>>,
): Award[] {
  const scoreOf = (team: Team) => correctByTeam[team.id] ?? 0;
  const best = Math.max(0, ...teams.map(scoreOf));
  if (best === 0) return [];
  const winners = teams.filter((team) => scoreOf(team) === best);
  const points = winners.length === 1 ? 2 : 1;
  const reason = winners.length === 1 ? "Won Charades" : "Tied for first in Charades";
  return winners.flatMap((team) =>
    team.playerIds.map((playerId) => ({ playerId, points, reason })),
  );
}

export const MIN_TEAM_SIZE = 2;

export type CharadesSettings = {
  categories: string[];
  difficulties: ("easy" | "medium" | "hard")[];
  excludedSubjects: ("religion" | "politics")[];
  turnMs: number;
  turnsPerTeam: number;
  sound: boolean;
};

export type Attempt = { text: string; correct: boolean };

export type CharadesRound = {
  settings: CharadesSettings;
  phase: "ready" | "play" | "review" | "result";
  teams: Team[];
  /** Counts every turn in the game, so teams simply alternate. */
  turn: number;
  prompt: string;
  attempts: Attempt[];
  correctByTeam: Record<string, number>;
  awards: Award[];
};

export const maxTeams = (playerCount: number) =>
  Math.min(4, Math.floor(playerCount / MIN_TEAM_SIZE));
export const suggestedTeams = (playerCount: number) => (playerCount >= 10 ? 3 : 2);
export const teamsAreValid = (teams: readonly Team[]) =>
  teams.length >= 2 && teams.every((team) => team.playerIds.length >= MIN_TEAM_SIZE);

export const createCharades = (settings: CharadesSettings, teams: Team[]): CharadesRound => ({
  settings,
  phase: "ready",
  teams,
  turn: 0,
  prompt: "",
  attempts: [],
  correctByTeam: {},
  awards: [],
});

export function getTurn({ teams, turn, settings }: CharadesRound) {
  const team = teams[turn % teams.length]!;
  const teamTurn = Math.floor(turn / teams.length);
  return {
    team,
    actorId: getActor(team, teamTurn)!,
    number: teamTurn + 1,
    isLast: turn === teams.length * settings.turnsPerTeam - 1,
  };
}

/** The prompt on screen when time ends is kept as a miss, so a photo finish can be put right. */
export const endTurn = (round: CharadesRound): CharadesRound => ({
  ...round,
  phase: "review",
  attempts: [...round.attempts, { text: round.prompt, correct: false }],
  prompt: "",
});

/** Adds the reviewed turn to the team's total, then moves on or finishes the game. */
export function confirmTurn(round: CharadesRound): CharadesRound {
  const { team, isLast } = getTurn(round);
  const correct = round.attempts.filter((attempt) => attempt.correct).length;
  const correctByTeam = {
    ...round.correctByTeam,
    [team.id]: (round.correctByTeam[team.id] ?? 0) + correct,
  };
  const next = { ...round, correctByTeam, attempts: [] };
  return isLast
    ? { ...next, phase: "result", awards: scoreCharades(round.teams, correctByTeam) }
    : { ...next, phase: "ready", turn: round.turn + 1 };
}
