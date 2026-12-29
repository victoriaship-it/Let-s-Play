"use client";

import { ButtonLink } from "@/components/Button";
import { Cloth } from "@/components/Cloth";
import { fitText } from "@/components/fitText";
import { Screen } from "@/components/Screen";
import { getNightAwards } from "@/core/scoring/awards";
import { getStandings } from "@/core/scoring/scoring";
import { useNight, useNightReady } from "@/core/session/store";

export function AwardsScreen() {
  const ready = useNightReady();
  const players = useNight((s) => s.players);
  const events = useNight((s) => s.scoreEvents);
  if (!ready) return <Screen title="Tonight's awards">{null}</Screen>;

  const winners = getStandings(players, events).filter(
    (s) => s.rank === 1 && s.points > 0,
  );
  if (winners.length === 0) {
    return (
      <Screen title="Tonight's awards">
        <p className="text-xl">
          No points yet, so no champion. Play a round first.
        </p>
        <ButtonLink href="/games">Choose a game</ButtonLink>
      </Screen>
    );
  }

  return (
    <Screen title="Tonight's awards">
      <section className="overflow-hidden rounded-md bg-accent text-center">
        <Cloth name="house" className="h-12" />
        <div className="p-6">
          <h2 className="text-lg font-bold">
            {winners.length > 1 ? "Joint winners" : "Winner"}
          </h2>
          <p className="font-display leading-tight text-balance break-words"
            style={fitText(winners.map((w) => w.player.name).join(" "), "clamp(3rem, 8vw, 4.5rem)", "5rem")}>
            {winners.map((w) => w.player.name).join(" & ")}
          </p>
          <p className="text-lg font-bold">{winners[0]!.points} {winners[0]!.points === 1 ? "point" : "points"}</p>
        </div>
        <Cloth name="house" className="h-12" />
      </section>
      <ul className="grid gap-3 sm:grid-cols-3">
        {getNightAwards(players, events).map((award) => (
          <li key={award.title} className="rounded-md bg-surface p-4">
            <h3 className="font-bold">{award.title}</h3>
            <p className="text-2xl font-black break-words">
              {award.playerNames.join(", ")}
            </p>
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
