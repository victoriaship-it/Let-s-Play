"use client";

import { Button } from "@/components/Button";
import { Choice, ChoiceGroup, toggleItem } from "@/components/Choices";
import { Screen } from "@/components/Screen";
import { Timer } from "@/components/Timer";
import { Big } from "../turns/Big";
import { TurnGame, type TurnGameConfig, type TurnProps } from "../turns/TurnGame";
import { categories, prompts, words } from "./content";
import { scoreExcuse, WORDS_PER_TURN } from "./rules";

type Card = { offence: string; words: string[]; used: string[]; freed: boolean };

function Turn({ phase, card, playerId, nameOf, talkMs, go, finish }: TurnProps<Card>) {
  const accused = nameOf(playerId);
  const offence = <Big testId="offence">{card.offence}</Big>;
  const usedAll = card.used.length === card.words.length;
  const decide = (freed: boolean) =>
    finish(scoreExcuse(playerId, freed, usedAll), { ...card, freed });

  if (phase === "charge") {
    return (
      <Screen title={`${accused}, you are accused of`}>
        {offence}
        <p className="text-xl font-bold">Your excuse must include these three words:</p>
        <ul aria-label="Words to use" className="flex flex-wrap gap-3">
          {card.words.map((word) => (
            <li
              key={word}
              className="rounded-2xl bg-surface px-5 py-3 font-display text-2xl sm:text-4xl"
            >
              {word}
            </li>
          ))}
        </ul>
        <Button className="min-h-16 text-xl" onClick={() => go("excuse")}>
          I can explain
        </Button>
      </Screen>
    );
  }
  if (phase === "excuse") {
    return (
      <Screen title={`${accused} can explain`}>
        <Timer label="Talk your way out of it" durationMs={talkMs} autoStart />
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
        <Button className="min-h-16 text-xl" onClick={() => go("vote")}>
          The family will now decide
        </Button>
      </Screen>
    );
  }
  if (phase === "vote") {
    return (
      <Screen title={`Is ${accused} guilty?`}>
        {offence}
        <p className="text-xl">
          Everybody except {accused}, raise your hand for guilty. If it&apos;s half and half, let
          them go.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Button className="min-h-20 text-xl" onClick={() => decide(false)}>
            Guilty
          </Button>
          <Button variant="secondary" className="min-h-20 text-xl" onClick={() => decide(true)}>
            Not guilty
          </Button>
        </div>
      </Screen>
    );
  }
  return (
    <Screen title={card.freed ? "Not guilty!" : "Guilty!"}>
      <p className="text-xl">
        {card.freed
          ? `${accused} may go. We are still watching.`
          : `${accused} will wash all the plates tonight.`}{" "}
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
  talkLegend: "Time to explain",
  talkSeconds: [30, 45, 60, 90],
  defaultSeconds: 60,
  firstPhase: "charge",
  skipPhases: ["charge"],
  deal: (draw, main) => ({
    offence: main().text,
    words: Array.from({ length: WORDS_PER_TURN }, () => draw(words).text),
    used: [],
    freed: false,
  }),
  Turn,
};

export const PlayScreen = () => <TurnGame config={config} />;
