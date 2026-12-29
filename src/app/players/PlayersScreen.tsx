"use client";

import { ButtonLink } from "@/components/Button";
import { missingPlayers, PlayersForm } from "@/components/PlayersForm";
import { Actions, Screen } from "@/components/Screen";
import { activePlayers } from "@/core/players/players";
import { useNight, useNightReady } from "@/core/session/store";

export function PlayersScreen() {
  const ready = useNightReady();
  const count = activePlayers(useNight((s) => s.players)).length;
  const missing = ready ? missingPlayers(count) : null;

  return (
    <Screen title="Who is playing?">
      <PlayersForm />
      {missing ? (
        <p className="font-bold">{missing}</p>
      ) : (
        <Actions>
          <ButtonLink href="/games">Choose a game</ButtonLink>
        </Actions>
      )}
    </Screen>
  );
}
