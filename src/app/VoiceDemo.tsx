"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Person, type Mood } from "@/components/art/Person";
import { Microphone } from "@/components/art/props";

const VOICES: { name: string; line: string; mood: Mood }[] = [
  { name: "A normal person", line: "Please pass me the salt.", mood: "smile" },
  {
    name: "A danfo conductor",
    line: "Salt! Salt! Salt! Enter with your salt! Hold your change o!",
    mood: "shout",
  },
  {
    name: "A football commentator",
    line: "He's looking at the salt. He's reaching. HE HAS PASSED THE SALT!",
    mood: "laugh",
  },
  {
    name: "Somebody crying at the airport",
    line: "Pass me... the salt... and call me when you land.",
    mood: "worried",
  },
  { name: "A landlord in January", line: "The salt. It was due on the first.", mood: "flat" },
];

/** One sentence, five people. */
export function VoiceDemo() {
  const [index, setIndex] = useState(0);
  const voice = VOICES[index]!;

  return (
    <section aria-label="Try a voice" className="grid min-w-0 content-end">
      <div className="flex flex-wrap gap-3">
        {VOICES.map(({ name }, at) => (
          <Button
            key={name}
            variant={at === index ? "primary" : "secondary"}
            aria-pressed={at === index}
            onClick={() => setIndex(at)}
          >
            {name}
          </Button>
        ))}
      </div>
      <div className="mt-8 grid items-end sm:grid-cols-[2fr_3fr]">
        <p
          aria-live="polite"
          className="relative grid min-h-40 place-items-center self-center rounded-[2rem] bg-surface p-6 text-center font-display text-2xl leading-tight text-balance after:absolute after:border-[0.9rem] after:border-transparent max-sm:order-first max-sm:mb-5 max-sm:after:top-[calc(100%-2px)] max-sm:after:border-t-surface sm:order-last sm:min-h-52 sm:text-3xl sm:after:top-1/2 sm:after:right-[calc(100%-2px)] sm:after:border-r-surface"
        >
          {voice.line}
        </p>
        <svg
          viewBox="-16 -40 232 300"
          aria-hidden
          className="mx-auto block h-72 sm:h-96 sm:max-w-full"
        >
          <Person
            who="chidinma"
            mood={voice.mood}
            look={[4, 0]}
            left={[14, 236, 92, 246]}
            right={[204, 200, 150, 142]}
          />
          <Microphone x={144} y={118} />
        </svg>
      </div>
    </section>
  );
}
