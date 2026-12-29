"use client";

import { useState, type ReactNode } from "react";
import { activePlayers } from "@/core/players/players";
import { useNight, useNightReady } from "@/core/session/store";
import type { GameId } from "@/core/types";
import { Button } from "./Button";
import { missingPlayers, PlayersForm } from "./PlayersForm";
import { Actions, Screen, StageContext } from "./Screen";

type Props = {
  game: GameId;
  minPlayers: number;
  /** Shown at the top of the setup screen. */
  notice?: ReactNode;
  children: ReactNode;
};

/** Asks who is playing when a game needs it. Names from an earlier game are kept, so it asks once. */
export function PlayersFirst(props: Props) {
  const ready = useNightReady();
  return ready ? <Gate {...props} /> : props.children;
}

function Gate({ game, minPlayers, notice, children }: Props) {
  const count = activePlayers(useNight((s) => s.players)).length;
  const inRound = useNight((s) => s.currentGame?.gameId === game && s.currentGame.state !== null);
  const [choosing, setChoosing] = useState(count < minPlayers);
  const missing = missingPlayers(count, minPlayers);

  if (inRound) return children;
  if (choosing || missing) {
    return (
      <Screen title="Who is playing?">
        <PlayersForm minPlayers={minPlayers} />
        <Actions
          note={
            <p role="status" className="text-sm font-bold">
              {missing ?? `${count} players. Add more, or carry on.`}
            </p>
          }
        >
          <Button disabled={missing !== null} onClick={() => setChoosing(false)}>
            Next
          </Button>
        </Actions>
      </Screen>
    );
  }

  const intro = (
    <>
      <p>
        {count} players.{" "}
        <button
          type="button"
          className="min-h-11 cursor-pointer font-bold underline underline-offset-4"
          onClick={() => setChoosing(true)}
        >
          Change players
        </button>
      </p>
      {notice}
    </>
  );
  return <StageContext value={{ intro }}>{children}</StageContext>;
}
