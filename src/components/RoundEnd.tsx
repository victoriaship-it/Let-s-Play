"use client";

import { Button } from "./Button";
import { Actions } from "./Screen";

/** The same three ways out at the end of every game. */
export function RoundEnd({
  onPlayAgain,
  onLeave,
}: {
  onPlayAgain: () => void;
  onLeave: (href: string) => void;
}) {
  return (
    <Actions>
      <Button onClick={onPlayAgain}>Play again</Button>
      <Button variant="secondary" onClick={() => onLeave("/leaderboard")}>
        See the scores
      </Button>
      <Button variant="secondary" onClick={() => onLeave("/games")}>
        Choose another game
      </Button>
    </Actions>
  );
}
