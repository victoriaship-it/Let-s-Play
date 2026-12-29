"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/Button";
import { Person, type Arm } from "@/components/art/Person";

const line = {
  fill: "none",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** The thing itself only appears once somebody has guessed. */
const ACTS: {
  answer: string;
  options: readonly string[];
  left: Arm;
  right: Arm;
  tilt: number;
  behind?: ReactNode;
  prop: ReactNode;
}[] = [
  {
    answer: "Starting a generator",
    options: ["Fishing", "Starting a generator", "Dancing at owambe"],
    left: [40, 250, 150, 262],
    right: [226, 180, 196, 232],
    tilt: 7,
    prop: (
      <g transform="translate(216 290)">
        <path d="M-20-54 30 34" {...line} stroke="#2c2a4a" strokeWidth="5" />
        <path d="M0 10h130v84H0Z" fill="#ff9470" />
        <path d="M0 10h130v24H0Z" fill="#ef7a54" />
        <path
          d="M-8 2h146M-8 100h146M-4 2v98M134 2v98"
          {...line}
          stroke="#2c2a4a"
          strokeWidth="9"
        />
        <circle cx="34" cy="62" r="19" fill="#fff" />
        <circle cx="34" cy="62" r="7" fill="#2c2a4a" />
        <path d="M74 48h40v10H74ZM74 66h40v10H74Z" fill="#ffcb52" />
        <path d="M104 0v-26h22" {...line} stroke="#2c2a4a" strokeWidth="9" />
        <path
          d="M140-34q14-12 26 0t26-4M142-54q12-10 22 0"
          {...line}
          stroke="#b79cf5"
          strokeWidth="9"
        />
      </g>
    ),
  },
  {
    answer: "Carrying a basin on your head",
    options: ["Surrendering", "Fixing a ceiling fan", "Carrying a basin on your head"],
    left: [-8, 118, 38, 4],
    right: [208, 118, 162, 4],
    tilt: 0,
    behind: (
      <>
        <circle cx="66" cy="-34" r="22" fill="#ff9470" />
        <circle cx="134" cy="-34" r="22" fill="#ff9470" />
        <circle cx="100" cy="-46" r="25" fill="#ffcb52" />
        <path d="M20-28h160l-24 48H44Z" fill="#58cdcb" />
        <path d="M14-34h172v14H14Z" fill="#38b3b1" />
      </>
    ),
    prop: null,
  },
  {
    answer: "Driving a danfo",
    options: ["Driving a danfo", "Kneading dough", "Playing the piano"],
    left: [-6, 214, 58, 218],
    right: [206, 214, 142, 218],
    tilt: -5,
    prop: (
      <g>
        <circle cx="100" cy="222" r="46" {...line} stroke="#2c2a4a" strokeWidth="13" />
        <path d="M56 222h88M100 222v44" {...line} stroke="#2c2a4a" strokeWidth="11" />
        <circle cx="100" cy="222" r="12" fill="#ffcb52" />
      </g>
    ),
  },
];

export function CharadesDemo({ children }: { children: ReactNode }) {
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState<string | null>(null);
  const act = ACTS[index]!;
  const answered = guess !== null;

  return (
    <div className="grid gap-10 lg:grid-cols-[5fr_7fr] lg:gap-16">
      <div className="grid content-start gap-10 lg:pb-24">
        {children}
        <section aria-label="Try guessing an act" className="grid min-h-44 content-start gap-4">
          <p aria-live="polite" className="font-display text-2xl leading-tight sm:text-3xl">
            {!answered
              ? "What is Ṣọlá doing?"
              : guess === act.answer
                ? "Correct! Your team gets it."
                : `No. ${act.answer}!`}
          </p>
          {answered ? (
            <Button
              className="justify-self-start"
              onClick={() => {
                setGuess(null);
                setIndex((index + 1) % ACTS.length);
              }}
            >
              Next act
            </Button>
          ) : (
            <div className="flex flex-wrap gap-3">
              {act.options.map((option) => (
                <Button key={option} variant="secondary" onClick={() => setGuess(option)}>
                  {option}
                </Button>
              ))}
            </div>
          )}
        </section>
      </div>
      <svg
        viewBox="-30 -76 410 496"
        aria-hidden
        className="mx-auto block w-full max-w-xl self-end lg:max-w-none"
      >
        <ellipse cx="175" cy="398" rx="196" ry="21" fill="#dabfff" />
        <g
          transform={`translate(${answered && index === 0 ? 0 : 75} 0) rotate(${act.tilt} 100 400)`}
          className="transition-transform duration-300"
        >
          {answered && act.behind}
          <Person
            who="sola"
            mood={answered ? "laugh" : "worried"}
            look={answered ? [4, 0] : [5, 3]}
            legs
            left={act.left}
            right={act.right}
            held={answered && index === 2 ? act.prop : null}
          />
        </g>
        {answered && index === 0 && act.prop}
      </svg>
    </div>
  );
}
