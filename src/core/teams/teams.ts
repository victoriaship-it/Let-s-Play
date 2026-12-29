import { shuffle, type Rng } from "../random/random";
import type { Team } from "../types";

/** Random teams whose sizes differ by no more than one. */
export function shuffleTeams(
  playerIds: readonly string[],
  teamCount: number,
  rng: Rng = Math.random,
): Team[] {
  if (!Number.isInteger(teamCount) || teamCount < 1 || teamCount > playerIds.length) {
    throw new RangeError(`Cannot make ${teamCount} teams from ${playerIds.length} players`);
  }
  const teams: Team[] = Array.from({ length: teamCount }, (_, i) => ({
    id: `team-${i + 1}`,
    name: `Team ${i + 1}`,
    playerIds: [],
  }));
  shuffle(playerIds, rng).forEach((id, i) => teams[i % teamCount]!.playerIds.push(id));
  return teams;
}

/** Moves a player by hand. Sizes are allowed to become uneven here. */
export function movePlayer(teams: readonly Team[], playerId: string, toTeamId: string): Team[] {
  if (!teams.some((team) => team.id === toTeamId)) return [...teams];
  return teams.map((team) => {
    const others = team.playerIds.filter((id) => id !== playerId);
    return { ...team, playerIds: team.id === toTeamId ? [...others, playerId] : others };
  });
}

/** Teams in the middle of a game: people who left are out, and new people join the smallest team. */
export function teamsNow(teams: readonly Team[], activeIds: readonly string[]): Team[] {
  const now = teams.map((team) => ({
    ...team,
    playerIds: team.playerIds.filter((id) => activeIds.includes(id)),
  }));
  const bySize = () => [...now].sort((a, b) => a.playerIds.length - b.playerIds.length);
  const placed = new Set(now.flatMap((team) => team.playerIds));
  for (const id of activeIds) if (!placed.has(id)) bySize()[0]!.playerIds.push(id);

  // A team that lost everybody gets somebody from the biggest one.
  for (const team of now) {
    const biggest = bySize().at(-1)!;
    if (team.playerIds.length === 0 && biggest.playerIds.length > 1) {
      team.playerIds.push(biggest.playerIds.pop()!);
    }
  }
  return now;
}
