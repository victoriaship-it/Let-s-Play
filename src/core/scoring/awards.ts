import type { Player, ScoreEvent } from "../types";
import { getStandings } from "./scoring";

export type NightAward = { title: string; detail: string; playerNames: string[] };

/** Funny awards worked out from the night's score events. Always gives three once anyone has scored. */
export function getNightAwards(
  players: readonly Player[],
  events: readonly ScoreEvent[],
): NightAward[] {
  const standings = getStandings(players, events);
  const played = events.filter((e) => e.gameId !== "manual");
  if (standings.length === 0 || played.length === 0) return [];

  const namesWithMost = (score: (playerId: string) => number) => {
    const scores = standings.map((s) => ({ name: s.player.name, value: score(s.player.id) }));
    const best = Math.max(...scores.map((s) => s.value));
    return best > 0 ? scores.filter((s) => s.value === best).map((s) => s.name) : [];
  };
  const mine = (id: string) => played.filter((e) => e.playerId === id && e.points > 0);
  const lowest = standings.at(-1)!.points;

  const candidates: NightAward[] = [
    {
      title: "Biggest single haul",
      detail: "One round, plenty points. Who did you know?",
      playerNames: namesWithMost((id) => Math.max(0, ...mine(id).map((e) => e.points))),
    },
    {
      title: "Jack of all trades",
      detail: "Scored in the most different games.",
      playerNames: namesWithMost((id) => new Set(mine(id).map((e) => e.gameId)).size),
    },
    {
      title: "Came for the food",
      detail: "The scoreboard is not the only thing that matters.",
      playerNames: standings.filter((s) => s.points === lowest).map((s) => s.player.name),
    },
  ];
  return candidates.filter((award) => award.playerNames.length > 0);
}
