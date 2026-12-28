"use client";

import { ButtonLink } from "@/components/Button";
import { Screen } from "@/components/Screen";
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
        <p className="text-xl">No points yet, so no champion. Play a round first.</p>
        <ButtonLink href="/games">Choose a game</ButtonLink>
      </Screen>
    );
  }

  return (
    <Screen title="Tonight's awards">
      <section className="rounded-3xl border-2 border-ink bg-accent p-6 text-center">
        <h2 className="text-lg font-bold">{winners.length > 1 ? "Joint winners" : "Winner"}</h2>
        <p className="text-4xl font-black text-balance break-words sm:text-6xl">
          {winners.map((w) => w.player.name).join(" & ")}
        </p>
        <p className="text-lg font-bold">{winners[0]!.points} points</p>
      </section>
      <ul className="grid gap-3 sm:grid-cols-3">
        {getNightAwards(players, events).map((award) => (
          <li key={award.title} className="rounded-2xl border-2 border-ink bg-surface p-4">
            <h3 className="font-bold">{award.title}</h3>
            <p className="text-2xl font-black break-words">{award.playerNames.join(", ")}</p>
            <p>{award.detail}</p>
          </li>
        ))}
      </ul>
      <ButtonLink href="/leaderboard" variant="secondary">
        Back to scores
      </ButtonLink>
    </Screen>
  );
}
