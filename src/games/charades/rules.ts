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
