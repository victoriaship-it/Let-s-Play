"use client";

import type { Award } from "@/core/scoring/scoring";
import { useNight } from "@/core/session/store";
import { Auntie } from "./Auntie";
import { Button } from "./Button";
import { Actions } from "./Screen";

/** Whoever got the most points this round. */
export function bestOf(awards: readonly Award[]): string[] {
  const totals = new Map<string, number>();
  for (const { playerId, points } of awards) {
    totals.set(playerId, (totals.get(playerId) ?? 0) + points);
  }
  const most = Math.max(0, ...totals.values());
  return most ? [...totals].flatMap(([id, points]) => (points === most ? [id] : [])) : [];
}

/** The end of every game: a word from Auntie, and the same three ways out. */
export function RoundEnd({
  awards,
  nameOf,
  onPlayAgain,
  onLeave,
}: {
  awards: readonly Award[];
  nameOf: (playerId: string) => string;
  onPlayAgain: () => void;
  onLeave: (href: string) => void;
}) {
  const best = bestOf(awards);
  const seed = useNight((s) => s.scoreEvents.length);
  return (
    <>
      <Auntie
        moment={best.length > 1 ? "tied" : best.length ? "round" : "nobody"}
        seed={seed}
        name={best[0] && nameOf(best[0])}
      />
      <Actions>
        <Button onClick={onPlayAgain}>Play again</Button>
        <Button variant="secondary" onClick={() => onLeave("/leaderboard")}>
          See the scores
        </Button>
        <Button variant="secondary" onClick={() => onLeave("/games")}>
          Choose another game
        </Button>
      </Actions>
    </>
  );
}
