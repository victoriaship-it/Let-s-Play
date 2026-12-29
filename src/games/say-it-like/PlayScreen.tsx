"use client";

import { Button } from "@/components/Button";
import { Screen } from "@/components/Screen";
import { Timer } from "@/components/Timer";
import { Big } from "../turns/Big";
import { PassTo } from "../turns/PassTo";
import { TurnGame, type TurnGameConfig, type TurnProps } from "../turns/TurnGame";
import { categories, prompts, sentences } from "./content";
import { makeOptions, scoreReading } from "./rules";

type Card = { character: string; sentence: string; options: string[]; guesserId: string | null };

const everybody = prompts.map((prompt) => prompt.text);

function Turn({ phase, card, playerId, playerIds, nameOf, talkMs, go, finish }: TurnProps<Card>) {
  const reader = nameOf(playerId);
  const options = (
    <ul aria-label="Who it could be" className="grid gap-2 sm:grid-cols-2">
      {card.options.map((option) => (
        <li key={option} className="rounded-2xl bg-surface px-4 py-3 text-lg font-bold">
          {option}
        </li>
      ))}
    </ul>
  );

  if (phase === "secret") {
    return (
      <PassTo
        name={reader}
        hint="You will read a sentence as somebody else."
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
        <p className="text-xl font-bold">Everybody else, shout who {reader} is:</p>
        {options}
        <Timer label="Say only this sentence, as often as you like" durationMs={talkMs} autoStart />
        <Button className="min-h-16 text-xl" onClick={() => go("guess")}>
          Somebody got it, or time is up
        </Button>
      </Screen>
    );
  }
  if (phase === "guess") {
    return (
      <Screen title="Who guessed it first?">
        <p className="text-xl">{reader}, only you know the answer. Tap the first correct person.</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {playerIds
            .filter((id) => id !== playerId)
            .map((id) => (
              <Button
                key={id}
                variant="secondary"
                className="min-h-16 text-xl wrap-anywhere"
                onClick={() => finish(scoreReading(playerId, id), { ...card, guesserId: id })}
              >
                {nameOf(id)}
              </Button>
            ))}
        </div>
        <Button className="min-h-16 text-xl" onClick={() => finish([])}>
          Nobody got it
        </Button>
      </Screen>
    );
  }
  return (
    <Screen title={card.guesserId ? `${nameOf(card.guesserId)} got it!` : "Nobody got it"}>
      <p className="text-xl font-bold">{reader} was</p>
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
  skipPhases: ["secret"],
  deal: (draw, main) => {
    const character = main().text;
    return {
      character,
      sentence: draw(sentences).text,
      options: makeOptions(character, everybody),
      guesserId: null,
    };
  },
  Turn,
};

export const PlayScreen = () => <TurnGame config={config} />;
