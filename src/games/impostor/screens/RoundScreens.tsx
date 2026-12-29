"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Screen } from "@/components/Screen";
import { Timer } from "@/components/Timer";
import { useNight } from "@/core/session/store";
import { canReveal, caughtImpostors, finishRound } from "../rules";
import type { RoundProps } from "./PlayScreen";

const listNames = (names: string[]) => names.join(" and ");

export function CluesScreen({ round, nameOf, update }: RoundProps) {
  return (
    <Screen title={`${nameOf(round.firstClueId)} starts`}>
      <p className="text-xl">
        Go round the room. Everybody gives one clue about the word, one word if you can. Too obvious
        and the impostor will catch it.
      </p>
      <Button className="min-h-16 text-xl" onClick={() => update({ ...round, phase: "discuss" })}>
        Everyone has given a clue
      </Button>
    </Screen>
  );
}

export function DiscussScreen({ round, update }: RoundProps) {
  const many = round.impostorIds.length > 1;
  return (
    <Screen title={many ? "Who are the impostors?" : "Who is the impostor?"}>
      <Timer label="Argue it out" durationMs={round.settings.discussionMs} />
      <Button className="min-h-16 text-xl" onClick={() => update({ ...round, phase: "vote" })}>
        Time to vote
      </Button>
    </Screen>
  );
}

export function VoteScreen({ round, nameOf, update }: RoundProps) {
  const [accused, setAccused] = useState<string[]>([]);
  const places = round.impostorIds.length;

  const toggle = (id: string) => {
    if (accused.includes(id)) setAccused(accused.filter((other) => other !== id));
    else if (places === 1) setAccused([id]);
    else if (accused.length < places) setAccused([...accused, id]);
  };
  const reveal = () => {
    const voted = { ...round, accusedIds: accused };
    if (caughtImpostors(voted).length > 0) {
      update({ ...voted, phase: "guess" });
    } else {
      finishAndScore(voted, [], update);
    }
  };

  return (
    <Screen title={round.tieBreak ? "Vote once more" : "Point at the impostor"}>
      <p className="text-xl">
        {round.tieBreak
          ? `Only choose between the tied people. If it ties again, ${
              places > 1 ? "leave that place empty" : "pick nobody"
            } and the impostor escapes.`
          : `Vote by a show of hands, then tap ${
              places > 1 ? `the ${places} people` : "the person"
            } with the most votes.`}
      </p>
      <ul className="grid gap-2 sm:grid-cols-2">
        {round.playerIds.map((id) => {
          const selected = accused.includes(id);
          return (
            <li key={id}>
              <Button
                variant={selected ? "accent" : "secondary"}
                className="w-full min-w-0 text-lg"
                aria-pressed={selected}
                disabled={!selected && places > 1 && accused.length === places}
                onClick={() => toggle(id)}
              >
                <span className="truncate">
                  {selected && "✓ "}
                  {nameOf(id)}
                </span>
              </Button>
            </li>
          );
        })}
      </ul>
      <Button
        className="min-h-16 text-xl"
        disabled={!canReveal(round, accused.length)}
        onClick={reveal}
      >
        {round.tieBreak && accused.length === 0 ? "Tied again, nobody is accused" : "Reveal the truth"}
      </Button>
      {!round.tieBreak && (
        <Button variant="secondary" onClick={() => update({ ...round, tieBreak: true })}>
          It&apos;s a tie
        </Button>
      )}
    </Screen>
  );
}

export function GuessScreen({ round, nameOf, update }: RoundProps) {
  const [wordShown, setWordShown] = useState(false);
  const [guessed, setGuessed] = useState<string[]>([]);
  const caught = caughtImpostors(round);
  const names = listNames(caught.map(nameOf));

  if (!wordShown) {
    return (
      <Screen title={`You caught ${names}!`}>
        <p className="text-xl">
          One last chance, {names}. The category was {round.secret.category}. Say the word out loud
          now{caught.length > 1 ? ", one guess each" : ""}.
        </p>
        <Button className="min-h-16 text-xl" onClick={() => setWordShown(true)}>
          They have guessed, show the word
        </Button>
      </Screen>
    );
  }

  return (
    <Screen title={round.secret.word}>
      <p className="text-xl">Who got it right?</p>
      {caught.map((id) => (
        <label
          key={id}
          className="flex min-h-14 items-center gap-3 rounded-2xl border-2 border-ink bg-surface px-4 text-lg font-bold has-checked:bg-accent"
        >
          <input
            type="checkbox"
            className="size-6 accent-ink"
            checked={guessed.includes(id)}
            onChange={(event) =>
              setGuessed(
                event.target.checked ? [...guessed, id] : guessed.filter((other) => other !== id),
              )
            }
          />
          {nameOf(id)} guessed the word
        </label>
      ))}
      <Button
        className="min-h-16 text-xl"
        onClick={() => finishAndScore(round, guessed, update)}
      >
        Give the points
      </Button>
    </Screen>
  );
}

/** Points are added here, once, as the round moves to its result. Refreshing can't add them again. */
function finishAndScore(
  round: RoundProps["round"],
  guessedIds: string[],
  update: RoundProps["update"],
) {
  const finished = finishRound(round, guessedIds);
  update(finished);
  useNight.getState().awardPoints(finished.awards, "impostor");
}

export function ResultScreen({
  round,
  nameOf,
  onPlayAgain,
  onLeave,
}: RoundProps & { onPlayAgain: () => void; onLeave: (href: string) => void }) {
  const escaped = round.impostorIds.filter((id) => !round.accusedIds.includes(id));
  const everyoneCaught = escaped.length === 0;
  const totals = round.playerIds
    .map((id) => ({
      id,
      points: round.awards.reduce((sum, a) => (a.playerId === id ? sum + a.points : sum), 0),
    }))
    .filter((row) => row.points > 0)
    .sort((a, b) => b.points - a.points);

  return (
    <Screen title={everyoneCaught ? "Caught!" : `${listNames(escaped.map(nameOf))} fooled you`}>
      <dl className="grid gap-4 rounded-3xl border-2 border-ink bg-accent p-5 sm:grid-cols-2">
        <div>
          <dt className="font-bold">{round.impostorIds.length > 1 ? "Impostors" : "Impostor"}</dt>
          <dd className="text-3xl font-black break-words">
            {listNames(round.impostorIds.map(nameOf))}
          </dd>
        </div>
        <div>
          <dt className="font-bold">The word</dt>
          <dd className="text-3xl font-black break-words">{round.secret.word}</dd>
        </div>
      </dl>
      <ul className="grid gap-2" aria-label="Points this round">
        {totals.map(({ id, points }) => (
          <li
            key={id}
            className="flex justify-between gap-4 rounded-2xl border-2 border-ink bg-surface px-4 py-3 text-lg font-bold"
          >
            <span className="min-w-0 truncate">{nameOf(id)}</span>
            <span className="tabular-nums">+{points}</span>
          </li>
        ))}
      </ul>
      <Button className="min-h-16 text-xl" onClick={onPlayAgain}>
        Play again
      </Button>
      <Button variant="secondary" onClick={() => onLeave("/leaderboard")}>
        See the scores
      </Button>
      <Button variant="secondary" onClick={() => onLeave("/games")}>
        Choose another game
      </Button>
    </Screen>
  );
}
