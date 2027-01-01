"use client";

import { useState } from "react";
import { Big } from "@/components/Big";
import { Button } from "@/components/Button";
import { Choice, ChoiceGroup, toggleItem } from "@/components/Choices";
import { RoundEnd } from "@/components/RoundEnd";
import { RoundPoints } from "@/components/RoundPoints";
import { Actions, Screen } from "@/components/Screen";
import { SlowButton } from "@/components/SlowButton";
import { Timer } from "@/components/Timer";
import { useNight } from "@/core/session/store";
import { finishParty, makeActs, VOTE_CATEGORIES, type PartyRound } from "../rules";
import type { PartyProps } from "./PartyGame";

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
          <li key={act.join()} className="flex gap-4 rounded-2xl bg-paper px-4 py-2.5 font-bold">
            <span className="w-6 tabular-nums">{index + 1}</span>
            <span className="min-w-0 wrap-anywhere">{actName(index)}</span>
          </li>
        ))}
      </ol>
      <Actions>
        <Button className="wrap-anywhere" onClick={onStart}>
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
      </Actions>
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
      <Big testId="topic">{round.topic}</Big>
      <Actions>
        <Button onClick={() => update({ ...round, phase: "prepare" })}>I&apos;ll take it</Button>
        <Button variant="secondary" disabled={round.swapped} onClick={onSwap}>
          {round.swapped ? "You have used your swap" : "Swap it (one time only)"}
        </Button>
      </Actions>
    </Screen>
  );
}

export function PrepareScreen({ config, round, update }: PartyProps) {
  return (
    <Screen title="Get ready">
      <p className="font-display text-2xl text-balance">{round.topic}</p>
      <p className="text-lg">{config.prepareHint}</p>
      <Timer
        label="Time to prepare"
        durationMs={round.settings.prepareMs}
        autoStart
        saveAs={`${config.id}:prepare-${round.actIndex}`}
      />
      <Actions>
        <Button onClick={() => update({ ...round, phase: "present", slideIndex: 0 })}>
          Start presenting
        </Button>
      </Actions>
    </Screen>
  );
}

export function ApplauseScreen({ round, actName, onNext }: PartyProps & { onNext: () => void }) {
  const next = round.actIndex + 1;
  return (
    <Screen title={round.timeUp ? "Time up!" : "That's the end!"}>
      <p aria-hidden className="text-center text-7xl motion-safe:animate-bounce">
        👏🏾
      </p>
      <p className="text-center font-display text-2xl text-balance">
        Clap for {actName(round.actIndex)}
      </p>
      <Actions>
        {/* The presenter may still be tapping through the slides when the time runs out. */}
        <SlowButton waitMs={1200} className="wrap-anywhere" onClick={onNext}>
          {next < round.acts.length ? `Next up: ${actName(next)}` : "Time to vote"}
        </SlowButton>
      </Actions>
    </Screen>
  );
}

export function VoteScreen({ config, round, actName, update }: PartyProps) {
  const [winners, setWinners] = useState<PartyRound["winners"]>(round.winners);
  const unfinished = VOTE_CATEGORIES.some((category) => winners[category].length === 0);

  return (
    <Screen title="Vote by show of hands">
      <p className="text-lg">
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
      <Actions>
        <Button
          disabled={unfinished}
          onClick={() => {
            // Points are added once, as the round moves to its result.
            const finished = finishParty(round, winners);
            update(finished);
            useNight.getState().awardPoints(finished.awards, config.id);
          }}
        >
          {unfinished ? "Pick a winner for all three" : "Give the points"}
        </Button>
      </Actions>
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
      <dl className="grid gap-4 rounded-2xl bg-accent p-5 sm:grid-cols-3">
        {VOTE_CATEGORIES.map((category) => (
          <div key={category} className="min-w-0">
            <dt className="font-bold">{category}</dt>
            <dd className="font-display text-xl wrap-anywhere">
              {round.winners[category].map(actName).join(", ")}
            </dd>
          </div>
        ))}
      </dl>
      <RoundPoints awards={round.awards} nameOf={nameOf} />
      <RoundEnd awards={round.awards} nameOf={nameOf} onPlayAgain={onPlayAgain} onLeave={onLeave} />
    </Screen>
  );
}
