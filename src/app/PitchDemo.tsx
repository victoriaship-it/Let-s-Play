"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Person } from "@/components/art/Person";
import { Slipper } from "@/components/art/props";

const SALES = [
  {
    product: "Slippers for the left leg only",
    pitches: ["They are imported.", "Your mother has a pair.", "Only one left!"],
    works: 1,
  },
  {
    product: "Pure water that is slightly crunchy",
    pitches: ["Because it's you, half price.", "A famous singer chews it.", "It fills your belly."],
    works: 0,
  },
  {
    product: "A clock that is always five minutes late",
    pitches: ["It is very accurate.", "Nobody will blame you again.", "You can pay small small."],
    works: 2,
  },
] as const;

/** Pick the line that will make Auntie buy. Only one of the three works. */
export function PitchDemo() {
  const [index, setIndex] = useState(0);
  const [said, setSaid] = useState<number | null>(null);
  const sale = SALES[index]!;
  const sold = said === sale.works;

  return (
    <section aria-label="Try selling something" className="grid min-w-0 content-end">
      <p className="font-display text-2xl leading-tight text-balance sm:text-3xl">
        Sell this to Auntie: {sale.product}
      </p>
      <div className="mt-5 flex min-h-40 flex-wrap content-start gap-3 sm:min-h-28">
        {said === null || !sold ? (
          sale.pitches.map((pitch, at) => (
            <Button
              key={pitch}
              variant="secondary"
              disabled={said === at}
              onClick={() => setSaid(at)}
            >
              {pitch}
            </Button>
          ))
        ) : (
          <Button
            onClick={() => {
              setSaid(null);
              setIndex((index + 1) % SALES.length);
            }}
          >
            Sell something else
          </Button>
        )}
      </div>
      <p
        aria-live="polite"
        className="relative mt-5 mr-2 ml-auto w-fit rounded-3xl bg-primary px-6 py-4 font-display text-xl text-white after:absolute after:top-[calc(100%-2px)] after:left-1/2 after:border-x-[0.7rem] after:border-t-[1.1rem] after:border-x-transparent after:border-t-primary sm:mr-10 sm:text-2xl"
      >
        {said === null ? "I'm listening." : sold ? "Wrap it for me!" : "Carry your market and go."}
      </p>
      <svg viewBox="-30 -46 560 300" aria-hidden className="mt-5 block w-full">
        <Person
          who="bayo"
          mood={said === null || sold ? "laugh" : "worried"}
          look={[5, 0]}
          left={[14, 236, 92, 246]}
          right={[212, 186, 236, 128]}
        />
        {index === 0 && <Slipper x={236} y={86} />}
        {index === 1 && (
          <g transform="translate(236 84) rotate(8)">
            <path d="M-26-32h52v64h-52Z" fill="#fff" />
            <path d="M-26-32h52v14h-52ZM-26 20h52v12h-52Z" fill="#6a4fcf" />
            <path d="M-12-4 0 6l12-10M-12 8" fill="none" stroke="#58cdcb" strokeWidth="6" />
          </g>
        )}
        {index === 2 && (
          <g transform="translate(236 84)">
            <circle r="36" fill="#6a4fcf" />
            <circle r="27" fill="#fff" />
            <path
              d="M0 0v-18M0 0l-13 6"
              fill="none"
              stroke="#2c2a4a"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </g>
        )}
        <g transform="translate(310 0)">
          <Person
            who="auntie"
            mood={said === null ? "smug" : sold ? "laugh" : "flat"}
            look={[-5, 0]}
            left={sold ? [-6, 130, 14, 62] : [14, 236, 92, 236]}
            right={sold ? [206, 130, 186, 62] : [186, 236, 108, 240]}
          />
        </g>
      </svg>
    </section>
  );
}
