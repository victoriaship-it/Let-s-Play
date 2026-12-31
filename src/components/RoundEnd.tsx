"use client";

import type { Award } from "@/core/scoring/scoring";
import { useNight } from "@/core/session/store";
import { useSound } from "@/core/sound";
import { Auntie } from "./Auntie";
import { Button } from "./Button";
import { Confetti } from "./Confetti";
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
  silent = false,
  onPlayAgain,
  onLeave,
}: {
  awards: readonly Award[];
  nameOf: (playerId: string) => string;
  /** Something else on the screen makes a sound already. */
  silent?: boolean;
  onPlayAgain: () => void;
  onLeave: (href: string) => void;
}) {
  const best = bestOf(awards);
  useSound(silent ? null : best.length ? "win" : "lose");
  const seed = useNight((s) => s.scoreEvents.length);
  return (
    <>
      {best.length > 0 && <Confetti />}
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
