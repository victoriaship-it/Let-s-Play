"use client";

import Link from "next/link";
import { ButtonLink } from "@/components/Button";
import { Cloth } from "@/components/Cloth";
import { Screen } from "@/components/Screen";
import { activePlayers } from "@/core/players/players";
import { useNight, useNightReady } from "@/core/session/store";
import type { GameDefinition } from "@/core/types";
import { games, whyUnavailable } from "@/games/registry";

const SCREEN_LABELS: Record<GameDefinition["bestScreen"], string> = {
  phone: "Best on a phone",
  large: "Best on a laptop or TV",
  any: "Any screen",
};

export function GameLibrary() {
  const ready = useNightReady();
  const count = activePlayers(useNight((s) => s.players)).length;

  return (
    <Screen title="Pick a game">
      <ul className="grid gap-4 sm:grid-cols-2">
        {games.map(({ definition: game }) => {
          const reason = ready ? whyUnavailable(game, count) : null;
          return (
            <li
              key={game.id}
              data-game={game.id}
              className="flex flex-col overflow-hidden rounded-md bg-paper ring-4 ring-ink"
            >
              <Cloth name={game.id} className="h-12" />
              <div className="flex flex-1 flex-col gap-3 p-5">
                <h2 className="font-display text-4xl">{game.name}</h2>
                <p className="flex-1 text-lg">{game.description}</p>
                <ul className="flex flex-wrap gap-2 text-sm font-bold">
                  {[
                    `${game.minPlayers} to ${game.maxPlayers} players`,
                    `About ${game.estimatedMinutes} min`,
                    SCREEN_LABELS[game.bestScreen],
                  ].map((tag) => (
                    <li key={tag} className="rounded-sm bg-surface px-3 py-1">
                      {tag}
                    </li>
                  ))}
                </ul>
                {reason ? (
                  <p className="flex min-h-12 items-center font-bold">
                    {reason}.&nbsp;
                    <Link href="/players" className="underline">
                      Add players
                    </Link>
                  </p>
                ) : (
                  <ButtonLink
                    href={`/games/${game.id}`}
                    aria-label={`Choose ${game.name}`}
                  >
                    Choose
                  </ButtonLink>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </Screen>
  );
}
