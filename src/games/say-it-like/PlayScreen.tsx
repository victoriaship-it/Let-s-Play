"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Actions, Screen } from "@/components/Screen";
import { Reaction } from "@/components/Reaction";
import { Timer } from "@/components/Timer";
import { Big } from "@/components/Big";
import { PassTo } from "../turns/PassTo";
import { TurnGame, type TurnGameConfig, type TurnProps } from "../turns/TurnGame";
import { categories, prompts, sentences } from "./content";
import { makeOptions, scoreReading } from "./rules";

type Card = { character: string; sentence: string; options: string[]; guesserIds: string[] };

const everybody = prompts.map((prompt) => prompt.text);

function Turn({
  phase,
  card,
  playerId,
  playerIds,
  nameOf,
  talkMs,
  timerKey,
  go,
  finish,
}: TurnProps<Card>) {
  const reader = nameOf(playerId);
  const [right, setRight] = useState<string[]>([]);
  /** "Ada", "Ada and Tolu", or "3 people". */
  const who = (ids: readonly string[]) =>
    ids.length > 2 ? `${ids.length} people` : ids.map(nameOf).join(" and ");
  const options = (
    <ul aria-label="Who it could be" className="grid gap-2 sm:grid-cols-2">
      {card.options.map((option) => (
        <li key={option} className="rounded-2xl bg-paper px-4 py-2.5">
          {option}
        </li>
      ))}
    </ul>
  );

  if (phase === "secret") {
    return (
      <PassTo
        playerId={playerId}
        name={reader}
        hint="You will read a sentence as somebody else."
        done="Hide it and show everybody the sentence"
        onDone={() => go("read")}
      >
        <div className="grid gap-3">
          <p className="text-lg font-bold">Say it like</p>
          <p className="text-balance break-words">{card.character}</p>
          <p className="text-lg font-bold">Your sentence: {card.sentence}</p>
        </div>
      </PassTo>
    );
  }
  if (phase === "read") {
    return (
      <Screen title={`${reader}, say it`}>
        <Big testId="sentence">{card.sentence}</Big>
        <p className="font-bold">Everybody else, shout who {reader} is:</p>
        {options}
        <Timer
          playerId={playerId}
          label="Say only this sentence, as often as you like"
          durationMs={talkMs}
          autoStart
          saveAs={timerKey}
        />
        <Actions>
          <Button onClick={() => go("guess")}>Somebody got it, or time is up</Button>
        </Actions>
      </Screen>
    );
  }
  if (phase === "guess") {
    return (
      <Screen title="Who got it right?">
        <p className="text-lg">
          {reader}, only you know the answer. Tap whoever got it first. If people said it together,
          tap all of them.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {playerIds
            .filter((id) => id !== playerId)
            .map((id) => (
              <Button
                key={id}
                variant={right.includes(id) ? "primary" : "secondary"}
                aria-pressed={right.includes(id)}
                className="wrap-anywhere"
                onClick={() =>
                  setRight(right.includes(id) ? right.filter((x) => x !== id) : [...right, id])
                }
              >
                {right.includes(id) && "✓ "}
                {nameOf(id)}
              </Button>
            ))}
        </div>
        <Actions>
          <Button
            className="wrap-anywhere"
            onClick={() => finish(scoreReading(playerId, right), { ...card, guesserIds: right })}
          >
            {right.length ? `${who(right)} got it` : "Nobody got it"}
          </Button>
        </Actions>
      </Screen>
    );
  }
  return (
    <Screen title={card.guesserIds?.length ? `${who(card.guesserIds)} got it!` : "Nobody got it"}>
      <Reaction
        playerIds={card.guesserIds?.length ? card.guesserIds : [playerId]}
        happy={!!card.guesserIds?.length}
      />
      <p className="font-bold">{reader} was</p>
      <Big testId="character">{card.character}</Big>
    </Screen>
  );
}

const config: TurnGameConfig<Card> = {
  id: "say-it-like",
  name: "Say It Like",
  prompts,
  categories,
  noun: ["character", "characters"],
  whoLegend: "Who is performing?",
  talkLegend: "Time to guess",
  talkSeconds: [30, 45, 60],
  defaultSeconds: 45,
  firstPhase: "secret",
  decidePhase: "guess",
  skipPhases: ["secret"],
  deal: (draw, main) => {
    const character = main().text;
    return {
      character,
      sentence: draw(sentences).text,
      options: makeOptions(character, everybody),
      guesserIds: [],
    };
  },
  Turn,
};

export const PlayScreen = () => <TurnGame config={config} />;
