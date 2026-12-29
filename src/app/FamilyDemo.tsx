"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Person } from "@/components/art/Person";

const CASES = [
  {
    offence: "finishing the meat and leaving the stew",
    excuse: [
      "An ",
      "astronaut",
      " came to fix the ",
      "ceiling fan",
      ". He was hungry. I only held his ",
      "umbrella",
      ".",
    ],
  },
  {
    offence: "arriving at the wedding when they were packing the chairs",
    excuse: [
      "My ",
      "tailor",
      " sewed my agbada to a ",
      "wheelbarrow",
      ". I came with the wheelbarrow. Ask the ",
      "goalkeeper",
      ".",
    ],
  },
  {
    offence: "reading a message and replying after nine days",
    excuse: [
      "A ",
      "crocodile",
      " was sitting on my phone. I played it the ",
      "piano",
      " until it became a ",
      "lawyer",
      " and left.",
    ],
  },
] as const;

/** Somebody is in trouble and the visitor is the family. */
export function FamilyDemo() {
  const [index, setIndex] = useState(0);
  const [verdict, setVerdict] = useState<"guilty" | "free" | null>(null);
  const trial = CASES[index]!;

  return (
    <section aria-label="Try judging an excuse" className="grid min-w-0 content-end">
      <div className="rounded-[2rem] bg-paper p-6 sm:p-8">
        <p className="text-lg">
          Ṣọlá is accused of <strong>{trial.offence}</strong>.
        </p>
        <p className="mt-3 font-display text-2xl leading-snug text-balance sm:text-3xl">
          &ldquo;
          {trial.excuse.map((part, at) =>
            at % 2 ? (
              <mark key={part} className="rounded-lg bg-accent px-1.5 text-ink">
                {part}
              </mark>
            ) : (
              part
            ),
          )}
          &rdquo;
        </p>
        <div className="mt-6 flex min-h-12 flex-wrap items-center gap-3">
          {verdict === null ? (
            <>
              <Button onClick={() => setVerdict("guilty")}>Guilty</Button>
              <Button variant="secondary" onClick={() => setVerdict("free")}>
                Let him go
              </Button>
            </>
          ) : (
            <>
              <p role="status" className="mr-2 text-lg font-bold">
                {verdict === "guilty"
                  ? "He will wash all the plates."
                  : "He is already back in the kitchen."}
              </p>
              <Button
                onClick={() => {
                  setVerdict(null);
                  setIndex((index + 1) % CASES.length);
                }}
              >
                Next case
              </Button>
            </>
          )}
        </div>
      </div>
      <svg viewBox="-20 -46 640 270" aria-hidden className="mt-6 block w-full">
        <Person
          who="auntie"
          mood={verdict === "free" ? "smug" : "shout"}
          look={[5, 0]}
          left={[14, 236, 92, 240]}
          right={[206, 180, 222, 124]}
        />
        <g transform="translate(200 0)">
          <Person
            who="sola"
            mood={verdict === "free" ? "laugh" : "worried"}
            look={[verdict === "guilty" ? 0 : -4, verdict === "guilty" ? 4 : -1]}
            left={verdict === "free" ? [-6, 130, 14, 58] : [4, 220, 72, 156]}
            right={verdict === "free" ? [206, 130, 186, 58] : [196, 220, 128, 156]}
          />
        </g>
        <g transform="translate(400 0)">
          <Person
            who="tolu"
            mood={verdict === "guilty" ? "laugh" : "flat"}
            look={[-5, 0]}
            left={[14, 236, 92, 236]}
            right={[186, 236, 108, 240]}
          />
        </g>
      </svg>
    </section>
  );
}
