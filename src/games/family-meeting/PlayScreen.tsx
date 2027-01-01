"use client";

import { Button } from "@/components/Button";
import { Choice, ChoiceGroup, toggleItem } from "@/components/Choices";
import { Actions, Screen } from "@/components/Screen";
import { Judge } from "@/components/Judge";
import { Reaction } from "@/components/Reaction";
import { Timer } from "@/components/Timer";
import { Big } from "@/components/Big";
import { TurnGame, type TurnGameConfig, type TurnProps } from "../turns/TurnGame";
import { categories, prompts, words } from "./content";
import { scoreExcuse, WORDS_PER_TURN } from "./rules";

type Card = { offence: string; words: string[]; used: string[]; freed: boolean };

function Turn({
  phase,
  card,
  playerId,
  nameOf,
  talkMs,
  prepareMs,
  timerKey,
  go,
  finish,
}: TurnProps<Card>) {
  const accused = nameOf(playerId);
  const offence = <Big testId="offence">{card.offence}</Big>;
  const wordList = (
    <>
      <p className="font-bold">Your excuse must include these three words:</p>
      <ul aria-label="Words to use" className="flex flex-wrap gap-3">
        {card.words.map((word) => (
          <li
            key={word}
            className="rounded-2xl bg-paper px-5 py-3 font-display text-xl sm:text-2xl"
          >
            {word}
          </li>
        ))}
      </ul>
    </>
  );
  const usedAll = card.used.length === card.words.length;
  const decide = (freed: boolean) =>
    finish(scoreExcuse(playerId, freed, usedAll), { ...card, freed });

  if (phase === "charge") {
    return (
      <Screen title={`${accused}, you are accused of`}>
        {offence}
        {wordList}
        <Actions>
          <Button onClick={() => go("prepare")}>Start preparing</Button>
        </Actions>
      </Screen>
    );
  }
  if (phase === "prepare") {
    return (
      <Screen title={`${accused}, prepare your excuse`}>
        <p className="font-display text-xl leading-tight text-balance">
          For <span data-testid="offence">{card.offence}</span>
        </p>
        <Timer
          playerId={playerId}
          label="Time to think"
          durationMs={prepareMs}
          autoStart
          // A new offence always gets a fresh clock.
          saveAs={`${timerKey}:prepare:${card.offence}`}
        />
        {wordList}
        <Actions>
          <Button onClick={() => go("excuse")}>I can explain</Button>
        </Actions>
      </Screen>
    );
  }
  if (phase === "excuse") {
    return (
      <Screen title={`${accused} can explain`}>
        <Timer
          playerId={playerId}
          label="Talk your way out of it"
          durationMs={talkMs}
          autoStart
          saveAs={timerKey}
        />
        <ChoiceGroup legend="Tick each word when you hear it">
          {card.words.map((word) => (
            <Choice
              key={word}
              checked={card.used.includes(word)}
              onChange={() => go("excuse", { ...card, used: toggleItem(card.used, word) })}
            >
              {word}
            </Choice>
          ))}
        </ChoiceGroup>
        {offence}
        <Actions>
          <Button onClick={() => go("vote")}>The family will now decide</Button>
        </Actions>
      </Screen>
    );
  }
  if (phase === "vote") {
    return (
      <Screen title={`Is ${accused} guilty?`}>
        {offence}
        <p className="text-lg">
          Everybody except {accused}, raise your hand for guilty. If it&apos;s half and half, let
          them go.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Button onClick={() => decide(false)}>Guilty</Button>
          <Button variant="secondary" onClick={() => decide(true)}>
            Not guilty
          </Button>
        </div>
      </Screen>
    );
  }
  return (
    <Screen title={card.freed ? "Not guilty!" : "Guilty!"}>
      <div className="flex flex-wrap items-end gap-4 lg:flex-nowrap">
        <Judge playerIds={[playerId]}>
          {card.freed
            ? `${accused} may go. We are still watching.`
            : `${accused} will wash all the plates tonight.`}
        </Judge>
        <Reaction playerIds={[playerId]} happy={card.freed} silent />
      </div>
      <p className="text-lg">
        {usedAll
          ? "All three words were used."
          : `${card.used.length} of ${card.words.length} words were used.`}
      </p>
      {offence}
    </Screen>
  );
}

const config: TurnGameConfig<Card> = {
  id: "family-meeting",
  name: "Family Meeting",
  prompts,
  categories,
  noun: ["offence", "offences"],
  whoLegend: "Who is in trouble?",
  customExample: "eating Chidinma's birthday cake at midnight",
  prepareSeconds: [15, 30, 45, 60],
  defaultPrepareSeconds: 30,
  talkLegend: "Time to explain",
  talkSeconds: [30, 45, 60, 90],
  defaultSeconds: 60,
  firstPhase: "charge",
  decidePhase: "vote",
  skipPhases: ["charge", "prepare"],
  deal: (draw, main) => ({
    offence: main().text,
    words: Array.from({ length: WORDS_PER_TURN }, () => draw(words).text),
    used: [],
    freed: false,
  }),
  Turn,
};

export const PlayScreen = () => <TurnGame config={config} />;
