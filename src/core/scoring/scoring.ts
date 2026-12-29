import { createId } from "../random/random";
import type { Player, ScoreEvent } from "../types";

export type Award = { playerId: string; points: number; reason: string };

export function createScoreEvents(
  awards: readonly Award[],
  gameId: ScoreEvent["gameId"],
  now: number = Date.now(),
): ScoreEvent[] {
  const batchId = createId();
  return awards
    .filter((award) => award.points !== 0)
    .map((award) => ({ ...award, id: createId(), gameId, createdAt: now, batchId }));
}

export const totalFor = (events: readonly ScoreEvent[], playerId: string) =>
  events.reduce((sum, e) => (e.playerId === playerId ? sum + e.points : sum), 0);

/** Records the difference, so the history of what happened stays intact. */
export function correctScore(
  events: readonly ScoreEvent[],
  playerId: string,
  newTotal: number,
  now?: number,
): ScoreEvent[] {
  const points = newTotal - totalFor(events, playerId);
  return [
    ...events,
    ...createScoreEvents([{ playerId, points, reason: "Score corrected" }], "manual", now),
  ];
}

export function undoLast(events: readonly ScoreEvent[]): ScoreEvent[] {
  const last = events.at(-1);
  return last ? events.filter((e) => e.batchId !== last.batchId) : [];
}

/** What undoLast would take back: one line for each person, with everything they got. */
export function lastChange(events: readonly ScoreEvent[]) {
  const last = events.at(-1);
  const batch = events.filter((e) => e.batchId === last?.batchId);
  return [...new Set(batch.map((e) => e.playerId))].map((playerId) => {
    const mine = batch.filter((e) => e.playerId === playerId);
    return { playerId, points: totalFor(mine, playerId), reasons: mine.map((e) => e.reason) };
  });
}

export type Standing = { player: Player; points: number; rank: number };

/** Tied players share a rank: 1, 1, 3. Players who left stay listed if they scored. */
export function getStandings(
  players: readonly Player[],
  events: readonly ScoreEvent[],
): Standing[] {
  const rows = players
    .map((player) => ({ player, points: totalFor(events, player.id) }))
    .filter((row) => row.player.active || row.points !== 0)
    .sort((a, b) => b.points - a.points || a.player.name.localeCompare(b.player.name));
  return rows.map((row) => ({
    ...row,
    rank: rows.findIndex((other) => other.points === row.points) + 1,
  }));
}
