"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Person } from "@/components/art/Person";
import { pickRandom } from "@/core/random/random";
import { prompts } from "@/games/debate-arena/content";

const topics = prompts.filter((topic) => !topic.subject);

/** Two people who did not choose their sides. */
export function DebateDemo() {
  const [topic, setTopic] = useState("Soup is a drink");
  const [swapped, setSwapped] = useState(false);

  return (
    <section
      aria-label="Try a debate topic"
      className="min-w-0 overflow-hidden rounded-[2rem] bg-coral bg-[linear-gradient(90deg,var(--coral)_50%,var(--aqua)_50%)] px-4 pt-4 sm:px-8 sm:pt-8"
    >
      <div className="grid justify-items-center gap-4 rounded-[1.5rem] bg-surface p-5 text-center sm:p-6">
        <p
          aria-live="polite"
          className="grid min-h-[4.5rem] place-items-center font-display text-2xl leading-tight text-balance sm:text-3xl"
        >
          {topic}
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            onClick={() => setTopic(pickRandom(topics.filter((t) => t.text !== topic))!.text)}
          >
            New topic
          </Button>
          <Button variant="secondary" onClick={() => setSwapped(!swapped)}>
            Swap sides
          </Button>
        </div>
      </div>
      <div className="mt-6 grid grid-cols-2">
        {(["tolu", "auntie"] as const).map((who, index) => {
          const isFor = (index === 0) !== swapped;
          return (
            <div key={who} className="grid min-w-0 justify-items-center gap-3">
              <p className="rounded-full bg-primary px-5 py-2 font-display text-lg text-white sm:text-2xl">
                {isFor ? "For" : "Against"}
              </p>
              <svg viewBox="-30 -36 260 292" aria-hidden className="block w-full max-w-72">
                {index === 0 ? (
                  <Person
                    who={who}
                    mood={isFor ? "shout" : "smug"}
                    look={[5, 0]}
                    left={[-6, 236, 44, 244]}
                    right={isFor ? [168, 210, 216, 128] : [186, 236, 108, 240]}
                  />
                ) : (
                  <Person
                    who={who}
                    mood={isFor ? "shout" : "smug"}
                    look={[-5, 0]}
                    left={isFor ? [32, 210, -16, 128] : [14, 236, 92, 240]}
                    right={[206, 236, 156, 244]}
                  />
                )}
              </svg>
            </div>
          );
        })}
      </div>
    </section>
  );
}
