"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Choice, ChoiceGroup, toggleItem } from "@/components/Choices";
import { RoundPoints } from "@/components/RoundPoints";
import { Screen } from "@/components/Screen";
import { Timer } from "@/components/Timer";
import { useNight } from "@/core/session/store";
import { finishParty, makeActs, VOTE_CATEGORIES, type PartyRound } from "../rules";
import type { PartyProps } from "./PlayScreen";

export function OrderScreen({
  round,
  actName,
  update,
  onStart,
}: PartyProps & { onStart: () => void }) {
  return (
    <Screen title="Running order">
      <ol className="grid gap-2">
        {round.acts.map((act, index) => (
          <li
            key={act.join()}
            className="flex gap-4 rounded-2xl border-2 border-ink bg-surface px-4 py-3 text-lg font-bold"
          >
            <span className="w-6 tabular-nums">{index + 1}</span>
            <span className="min-w-0 break-words">{actName(index)}</span>
          </li>
        ))}
      </ol>
      <Button className="min-h-16 text-xl" onClick={onStart}>
        Start with {actName(0)}
      </Button>
      <Button
        variant="secondary"
        onClick={() =>
          update({ ...round, acts: makeActs(round.acts.flat(), round.settings.inPairs) })
        }
      >
        Shuffle again
      </Button>
    </Screen>
  );
}

export function TopicScreen({
  round,
  actName,
  update,
  onSwap,
}: PartyProps & { onSwap: () => void }) {
  return (
    <Screen title={`${actName(round.actIndex)}, your topic is`}>
      <p
        data-testid="topic"
        className="rounded-3xl border-2 border-ink bg-accent p-6 text-[clamp(1.75rem,5vw,4rem)] leading-tight font-black text-balance break-words"
      >
        {round.topic}
      </p>
      <Button className="min-h-16 text-xl" onClick={() => update({ ...round, phase: "prepare" })}>
        I&apos;ll take it
      </Button>
      <Button variant="secondary" disabled={round.swapped} onClick={onSwap}>
        {round.swapped ? "You have used your swap" : "Swap it (one time only)"}
      </Button>
    </Screen>
  );
}

export function PrepareScreen({ round, update }: PartyProps) {
  return (
    <Screen title="Get ready">
      <p className="text-2xl font-bold text-balance">{round.topic}</p>
      <p className="text-lg">
        Plan your opening line. You will see five slides, for the first time, together with
        everybody else. Tap the slide to move on.
      </p>
      <Timer label="Time to prepare" durationMs={round.settings.prepareMs} autoStart />
      <Button
        className="min-h-16 text-xl"
        onClick={() => update({ ...round, phase: "present", slideIndex: 0 })}
      >
        Start presenting
      </Button>
    </Screen>
  );
}

export function ApplauseScreen({
  round,
  actName,
  onNext,
}: PartyProps & { onNext: () => void }) {
  const next = round.actIndex + 1;
  return (
    <Screen title={round.timeUp ? "Time up!" : "That's the end!"}>
      <p aria-hidden className="text-center text-8xl motion-safe:animate-bounce">
        👏🏾
      </p>
      <p className="text-center text-3xl font-black text-balance">
        Clap for {actName(round.actIndex)}
      </p>
      <Button className="min-h-16 text-xl" onClick={onNext}>
        {next < round.acts.length ? `Next up: ${actName(next)}` : "Time to vote"}
      </Button>
    </Screen>
  );
}

export function VoteScreen({ round, actName, update }: PartyProps) {
  const [winners, setWinners] = useState<PartyRound["winners"]>(round.winners);
  const unfinished = VOTE_CATEGORIES.some((category) => winners[category].length === 0);

  return (
    <Screen title="Vote by show of hands">
      <p className="text-xl">
        Nobody votes for themselves. Tap the winner of each one. If it&apos;s a tie, tap everyone
        who tied.
      </p>
      {VOTE_CATEGORIES.map((category) => (
        <ChoiceGroup key={category} legend={category}>
          {round.acts.map((act, index) => (
            <Choice
              key={act.join()}
              checked={winners[category].includes(index)}
              onChange={() =>
                setWinners({ ...winners, [category]: toggleItem(winners[category], index) })
              }
            >
              {actName(index)}
            </Choice>
          ))}
        </ChoiceGroup>
      ))}
      <Button
        className="min-h-16 text-xl"
        disabled={unfinished}
        onClick={() => {
          // Points are added once, as the round moves to its result.
          const finished = finishParty(round, winners);
          update(finished);
          useNight.getState().awardPoints(finished.awards, "powerpoint-party");
        }}
      >
        {unfinished ? "Pick a winner for all three" : "Give the points"}
      </Button>
    </Screen>
  );
}

export function ResultScreen({
  round,
  actName,
  nameOf,
  onPlayAgain,
  onLeave,
}: PartyProps & { onPlayAgain: () => void; onLeave: (href: string) => void }) {
  return (
    <Screen title="The people have spoken">
      <dl className="grid gap-4 rounded-3xl border-2 border-ink bg-accent p-5 sm:grid-cols-3">
        {VOTE_CATEGORIES.map((category) => (
          <div key={category} className="min-w-0">
            <dt className="font-bold">{category}</dt>
            <dd className="text-2xl font-black break-words">
              {round.winners[category].map(actName).join(", ")}
            </dd>
          </div>
        ))}
      </dl>
      <RoundPoints awards={round.awards} nameOf={nameOf} />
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
