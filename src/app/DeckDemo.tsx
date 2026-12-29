"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Person } from "@/components/art/Person";
import { prompts, slidesFor } from "@/games/make-it-make-sense/decks";
import { slideGround } from "@/games/make-it-make-sense/ground";
import { SlideView } from "@/games/powerpoint-party/screens/SlideView";
import type { Slide } from "@/games/powerpoint-party/slides";

const TOPICS = ["The flying slipper", "I'm on my way", "Where does my salary"].map((start) =>
  prompts.find((topic) => topic.text.includes(start))!,
);

const ink = {
  fill: "none",
  stroke: "#2c2a4a",
  strokeWidth: 6,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** A picture on the first slide of each of these three decks. */
const COVERS = [
  <g key="slipper">
    <path d="M12 104Q70 4 164 40" {...ink} strokeDasharray="2 15" />
    <g transform="translate(196 58) rotate(24)">
      <path
        d="M-52-14q22-16 52-8 40-8 54 8 8 16-12 24-30 8-52-2-32 6-42-6-6-8 0-16Z"
        fill="#6a4fcf"
      />
      <path d="M-46-10q20-12 46-5 34-7 47 6" {...ink} stroke="#b79cf5" />
      <path d="M36-10Q14-30-8-20M36-10Q20 12-4 10" {...ink} stroke="#ff9470" strokeWidth="9" />
    </g>
  </g>,
  <g key="bed">
    <path d="M52 34v76M224 74v36M52 92h172" {...ink} strokeWidth="9" />
    <path d="M60 60h44q10 0 10 10v18H60Z" fill="#fff" />
    <circle cx="96" cy="58" r="19" fill="#6b3f22" />
    <path d="M77 54q4-22 24-18 16 4 14 20Z" fill="#241a2e" />
    <path d="M90 61q5 4 10 0" {...ink} strokeWidth="4" />
    <path d="M110 88V68q48-22 110 2v18Z" fill="#6a4fcf" />
    <path d="M144 40h20l-20 20h20M176 14h14l-14 14h14" {...ink} strokeWidth="5" />
  </g>,
  <g key="wallet">
    <path d="M58 44q0-12 12-12h122q12 0 12 12v58q0 12-12 12H70q-12 0-12-12Z" fill="#6b3f22" />
    <path d="M58 52h146v14H58Z" fill="#4f2d17" />
    <path d="M166 66h46v28h-46q-12-14 0-28Z" fill="#ff9470" />
    <circle cx="178" cy="80" r="5" fill="#fff" />
    <path d="M112 34q-22-6-14-24" {...ink} strokeWidth="4" strokeDasharray="1 9" />
    <path d="M98 2q-20-12-20 4 4 10 20 2 16 8 20-2 0-16-20-4Z" fill="#6a4fcf" />
  </g>,
];

/** The real slide, drawn at 640 by 400 and shrunk. */
function Thumbnail({ slide }: { slide: Slide }) {
  return (
    <span
      aria-hidden
      className="block h-[33px] w-[52px] overflow-hidden rounded-md sm:h-[55px] sm:w-[88px]"
    >
      <span
        className={`grid h-[400px] w-[640px] origin-top-left scale-[0.0825] items-center p-8 [--slide-h:4px] [--slide-min:4px] [--slide-w:6.4px] sm:scale-[0.1375] ${slideGround(slide)}`}
      >
        <SlideView slide={slide} />
      </span>
    </span>
  );
}

/** One topic and the slides written for it, to show that they belong together. */
export function DeckDemo() {
  const [at, setAt] = useState({ topic: 0, slide: 0 });
  const topic = TOPICS[at.topic]!;
  const slides = slidesFor(topic.id);
  const slide = slides[at.slide]!;

  return (
    <section aria-label="Try a Make It Make Sense deck" className="grid min-w-0 content-end">
      <div className="relative z-10 min-w-0 rounded-[1.75rem] bg-primary p-3 sm:p-4">
        <p
          aria-live="polite"
          className="flex min-h-14 items-center px-2 pb-3 font-display text-xl leading-tight text-white sm:text-2xl"
        >
          {topic.text}
        </p>
        <div
          data-testid="deck-slide"
          className={`@container-size h-80 overflow-hidden rounded-2xl transition-colors duration-300 sm:h-[24rem] ${slideGround(slide)}`}
        >
          <div className="grid h-full content-center gap-4 p-5 [--slide-h:1cqh] [--slide-min:1cqmin] [--slide-w:1.35cqw] sm:p-8">
            {at.slide === 0 && (
              <svg viewBox="0 -14 270 134" aria-hidden className="mx-auto h-28 sm:h-36">
                {COVERS[at.topic]}
              </svg>
            )}
            <SlideView slide={slide} />
          </div>
        </div>
        <ul aria-label="Slides" className="flex justify-between gap-1 pt-3">
          {slides.map((each, index) => (
            <li key={each.id}>
              <button
                type="button"
                aria-label={`Slide ${index + 1}: ${each.title}`}
                aria-pressed={index === at.slide}
                onClick={() => setAt({ ...at, slide: index })}
                className="grid min-h-11 place-items-center rounded-xl border-2 border-transparent sm:p-0.5 transition-transform hover:-translate-y-1 aria-pressed:border-white"
              >
                <Thumbnail slide={each} />
              </button>
            </li>
          ))}
        </ul>
      </div>
      <div className="flex min-h-40 items-end justify-between gap-4 sm:min-h-48">
        <div className="flex flex-wrap gap-3 self-start pt-5">
          <Button onClick={() => setAt({ ...at, slide: (at.slide + 1) % slides.length })}>
            Next slide
          </Button>
          <Button
            variant="secondary"
            onClick={() => setAt({ topic: (at.topic + 1) % TOPICS.length, slide: 0 })}
          >
            Change the topic
          </Button>
        </div>
        <svg
          viewBox="-10 -26 250 226"
          aria-hidden
          className="block h-36 shrink-0 max-[420px]:h-28 sm:h-44"
        >
          <Person
            who="tolu"
            mood="shout"
            look={[-4, -4]}
            left={[14, 236, 92, 236]}
            right={[210, 150, 214, 60]}
          />
        </svg>
      </div>
    </section>
  );
}
