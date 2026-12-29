"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/Button";
import { Person } from "@/components/art/Person";

const EXAMPLES = [
  "Why Tunde is always last to pay",
  "The night Chidinma cooked",
  "Who finished the meat in the pot",
  "Why Sola says 'on my way' from bed",
] as const;

/** Type a gist and somebody has to defend it at once. Nothing typed here is kept. */
export function GistDemo({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState("");
  const [gist, setGist] = useState<string>(EXAMPLES[0]);

  return (
    <div className="grid gap-12 lg:grid-cols-[5fr_7fr] lg:gap-16">
      <div className="grid content-center gap-6 lg:pb-24">
        {children}
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            const typed = draft.trim();
            setGist(
              typed || EXAMPLES[(EXAMPLES.findIndex((e) => e === gist) + 1) % EXAMPLES.length]!,
            );
            setDraft("");
          }}
        >
          <label htmlFor="gist" className="font-bold">
            Try one about your friends
          </label>
          <input
            id="gist"
            value={draft}
            maxLength={60}
            autoComplete="off"
            onChange={(event) => setDraft(event.target.value)}
            className="min-h-14 w-full min-w-0 rounded-full border-2 border-line bg-surface px-6 text-lg"
          />
          <Button type="submit" className="min-h-14 justify-self-start px-7 text-lg">
            {draft.trim() ? "Make Bayo defend it" : "Show me another"}
          </Button>
        </form>
      </div>
      <div className="grid min-w-0 content-end">
        <div className="relative rounded-[2rem] bg-surface p-6 text-center after:absolute after:top-[calc(100%-2px)] after:left-1/2 after:-translate-x-1/2 after:border-x-[1.1rem] after:border-t-[1.6rem] after:border-x-transparent after:border-t-surface sm:p-10">
          <p className="text-lg">Bayo, defend this:</p>
          <p
            aria-live="polite"
            className="mt-2 grid min-h-[2lh] place-items-center font-display text-2xl leading-tight text-balance wrap-anywhere sm:text-4xl"
          >
            {gist}
          </p>
        </div>
        <svg viewBox="-20 -34 640 290" aria-hidden className="mt-10 block w-full">
          <Person
            who="tolu"
            mood="laugh"
            look={[5, 0]}
            left={[14, 236, 92, 240]}
            right={[190, 190, 214, 134]}
          />
          <g transform="translate(200 0)">
            <Person
              who="bayo"
              mood="worried"
              look={[0, -4]}
              left={[-4, 176, 52, 120]}
              right={[186, 236, 108, 246]}
            />
          </g>
          <g transform="translate(400 0)">
            <Person
              who="auntie"
              mood="laugh"
              look={[-5, 0]}
              left={[12, 200, -8, 140]}
              right={[186, 236, 108, 240]}
            />
          </g>
        </svg>
      </div>
    </div>
  );
}
