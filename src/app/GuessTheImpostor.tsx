"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Person, type Arm, type Mood, type Who } from "@/components/art/Person";

/** Each clue is what that person says about the word. The impostor is guessing. */
const ROUNDS = [
  {
    word: "Jollof rice",
    impostor: 2,
    clues: ["Party", "Smoky", "You wear it", "Red"],
  },
  {
    word: "Generator",
    impostor: 0,
    clues: ["Very sweet", "Noise", "Fuel", "NEPA"],
  },
  {
    word: "Lagos traffic",
    impostor: 3,
    clues: ["Third Mainland", "Horn", "Hours", "Add pepper"],
  },
  {
    word: "Suya",
    impostor: 1,
    clues: ["Night time", "It needs a visa", "Onions", "Newspaper"],
  },
  {
    word: "Landlord",
    impostor: 2,
    clues: ["Rent", "January", "Add more salt", "Hide"],
  },
] as const;

const PEOPLE: {
  who: Who;
  name: string;
  mood: Mood;
  look: [number, number];
  left?: Arm;
  right?: Arm;
}[] = [
  {
    who: "tolu",
    name: "Tolu",
    mood: "smug",
    look: [4, 0],
    left: [14, 236, 92, 244],
    right: [186, 236, 108, 256],
  },
  {
    who: "bayo",
    name: "Bayo",
    mood: "smile",
    look: [4, 1],
    right: [196, 190, 176, 128],
  },
  { who: "chidinma", name: "Chidinma", mood: "smile", look: [-4, 1] },
  {
    who: "sola",
    name: "Ṣọlá",
    mood: "flat",
    look: [-4, 0],
    left: [14, 236, 92, 252],
    right: [186, 236, 108, 240],
  },
];

/** A small round of Impostor that a visitor can win before adding any players. */
export function GuessTheImpostor() {
  const [roundIndex, setRoundIndex] = useState(0);
  const [guess, setGuess] = useState<number | null>(null);
  const round = ROUNDS[roundIndex]!;
  const answered = guess !== null;
  const liar = PEOPLE[round.impostor]!.name;

  return (
    <section aria-label="Try a round of Impostor" className="grid min-w-0 content-between gap-8">
      <div className="flex min-h-20 flex-wrap items-center justify-between gap-x-8 gap-y-3">
        <p
          aria-live="polite"
          className="max-w-[24ch] font-display text-2xl leading-tight sm:text-3xl"
        >
          {!answered
            ? `The word is ${round.word}. One person was not told. Who?`
            : guess === round.impostor
              ? `Correct! ${liar} had no idea.`
              : `${PEOPLE[guess]!.name} was innocent. It was ${liar}.`}
        </p>
        {answered && (
          <Button
            onClick={() => {
              setGuess(null);
              setRoundIndex((roundIndex + 1) % ROUNDS.length);
            }}
          >
            Next word
          </Button>
        )}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-8 sm:grid-cols-4">
        {PEOPLE.map(({ who, name, mood, look, left, right }, index) => {
          const caught = answered && index === round.impostor;
          return (
            <li key={who} className="flex">
              <button
                type="button"
                disabled={answered}
                onClick={() => setGuess(index)}
                className="group flex w-full flex-col items-center rounded-t-3xl disabled:cursor-default"
              >
                <span
                  className={`relative grid min-h-16 w-full place-items-center rounded-3xl px-2 py-2 font-display text-lg leading-tight transition-colors after:absolute after:top-[calc(100%-2px)] after:left-1/2 after:size-0 after:border-x-[0.6rem] after:border-t-[0.9rem] after:border-x-transparent ${
                    caught
                      ? "bg-primary text-white after:border-t-primary"
                      : "bg-surface after:border-t-surface group-enabled:group-hover:bg-primary group-enabled:group-hover:text-white group-enabled:group-hover:after:border-t-primary"
                  }`}
                >
                  {caught ? "They got me" : round.clues[index]}
                </span>
                <span className="mt-6 text-lg font-bold">{name}</span>
                <svg
                  viewBox="-8 -30 216 456"
                  preserveAspectRatio="xMidYMin slice"
                  aria-hidden
                  className="mt-auto aspect-[216/286] w-full max-w-60 lg:aspect-[216/456] origin-bottom transition-transform duration-200 group-enabled:group-hover:scale-[1.04]"
                >
                  <Person
                    who={who}
                    legs
                    mood={caught ? "worried" : answered ? "laugh" : mood}
                    look={caught ? [0, 4] : answered ? [index < round.impostor ? 4 : -4, 0] : look}
                    left={left}
                    right={right}
                  />
                </svg>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
