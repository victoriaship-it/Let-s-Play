"use client";

import { AUNTIE_LINES, type AuntieMoment } from "@/core/host/lines";
import { forYou } from "@/boards/board";
import { useNight } from "@/core/session/store";
import { Person } from "./art/Person";

/** The host. She has something to say between rounds, never during one, and can be told to rest. */
export function Auntie({
  moment,
  seed,
  name = "",
}: {
  moment: AuntieMoment;
  /** Picks the line. The same number always gives the same line, so it does not jump about. */
  seed: number;
  name?: string;
}) {
  const quiet = useNight((s) => s.quietAuntie);
  const setQuiet = useNight((s) => s.setQuietAuntie);
  if (quiet) {
    return (
      <button
        type="button"
        className="min-h-11 w-fit text-sm underline"
        onClick={() => setQuiet(false)}
      >
        Call Auntie back
      </button>
    );
  }
  const lines = AUNTIE_LINES[moment];
  return (
    <aside aria-label="Auntie" className="flex items-end gap-3">
      <svg viewBox="0 -34 200 204" aria-hidden className="film-breathe h-20 shrink-0 sm:h-24">
        <clipPath id="auntie-bust">
          <path d="M-20-40h240v210H-20Z" />
        </clipPath>
        <g clipPath="url(#auntie-bust)">
          <Person who="auntie" mood="smug" look={[4, 0]} />
        </g>
      </svg>
      <div className="grid min-w-0 justify-items-start">
        <p className="rounded-2xl rounded-bl-none bg-accent px-4 py-2.5 leading-snug font-bold wrap-anywhere">
          {forYou(lines[seed % lines.length]!.replaceAll("{name}", name))}
        </p>
        <button type="button" className="min-h-11 text-sm underline" onClick={() => setQuiet(true)}>
          Let Auntie rest
        </button>
      </div>
    </aside>
  );
}
