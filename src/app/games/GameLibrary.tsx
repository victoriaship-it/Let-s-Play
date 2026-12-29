import { GameArt } from "@/components/art/GameArt";
import { ButtonLink } from "@/components/Button";
import { Screen } from "@/components/Screen";
import { games } from "@/games/registry";

export function GameLibrary() {
  return (
    <Screen title="Pick a game">
      <ul className="grid gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {games.map(({ definition: game }) => (
          <li
            key={game.id}
            className="relative flex overflow-hidden rounded-3xl bg-surface sm:flex-col"
          >
            <GameArt game={game.id} className="w-28 shrink-0 sm:h-36 sm:w-full" />
            <div className="flex min-w-0 flex-1 flex-col gap-1 p-4 sm:p-5">
              <h2 className="text-xl leading-tight">{game.name}</h2>
              <p>{game.description}</p>
              <p className="text-sm">
                {game.estimatedMinutes} minutes,{" "}
                {game.bestScreen === "phone" ? "best on a phone" : "best on a laptop or TV"}
              </p>
              {/* The link covers the whole card, so a tap anywhere starts the game. */}
              <div className="mt-auto grid pt-3">
                <ButtonLink
                  href={`/games/${game.id}/play`}
                  aria-label={`Play ${game.name}`}
                  className="min-h-11! after:absolute after:inset-0"
                >
                  Play
                </ButtonLink>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Screen>
  );
}
