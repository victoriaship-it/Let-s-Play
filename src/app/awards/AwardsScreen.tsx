"use client";

import { ButtonLink } from "@/components/Button";
import { Champion } from "@/components/art/Champion";
import { fitText } from "@/components/fitText";
import { Actions, Screen } from "@/components/Screen";
import { lookOf } from "@/core/players/looks";
import { getNightAwards } from "@/core/scoring/awards";
import { getStandings } from "@/core/scoring/scoring";
import { useNight, useNightReady } from "@/core/session/store";

export function AwardsScreen() {
  const ready = useNightReady();
  const players = useNight((s) => s.players);
  const events = useNight((s) => s.scoreEvents);
  if (!ready) return <Screen title="Tonight's awards">{null}</Screen>;

  const winners = getStandings(players, events).filter((s) => s.rank === 1 && s.points > 0);
  if (winners.length === 0) {
    return (
      <Screen title="Tonight's awards">
        <p className="text-lg">No points yet, so no champion. Play a round first.</p>
        <Actions>
          <ButtonLink href="/games">Choose a game</ButtonLink>
        </Actions>
      </Screen>
    );
  }

  return (
    <Screen title="Tonight's awards">
      <section className="overflow-hidden rounded-3xl bg-primary text-center text-white">
        <div className="p-6">
          <h2 className="text-lg font-bold">{winners.length > 1 ? "Joint winners" : "Winner"}</h2>
          <p
            className="font-black leading-tight text-balance wrap-anywhere"
            style={fitText(
              winners.map((w) => w.player.name).join(" "),
              "clamp(2.25rem, 4.5vw, 3.5rem)",
              "5rem",
            )}
          >
            {winners.map((w) => w.player.name).join(" & ")}
          </p>
          <p className="text-lg font-bold">
            {winners[0]!.points} {winners[0]!.points === 1 ? "point" : "points"}
          </p>
          <div className="mt-4 -mb-6 flex justify-center">
            {winners.slice(0, 3).map(({ player }) => (
              <Champion key={player.id} look={lookOf(player)} className="w-52 min-w-0 sm:w-64" />
            ))}
          </div>
        </div>
      </section>
      <ul className="grid gap-3 sm:grid-cols-3">
        {getNightAwards(players, events).map((award) => (
          <li key={award.title} className="rounded-2xl bg-surface p-4">
            <h3 className="font-bold">{award.title}</h3>
            <p className="font-display text-xl wrap-anywhere">{award.playerNames.join(", ")}</p>
            <p>{award.detail}</p>
          </li>
        ))}
      </ul>
      <Actions>
        <ButtonLink href="/leaderboard" variant="secondary">
          Back to scores
        </ButtonLink>
      </Actions>
    </Screen>
  );
}
