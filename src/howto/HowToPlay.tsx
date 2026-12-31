"use client";

import dynamic from "next/dynamic";
import { useState, type ComponentProps, type ReactNode } from "react";
import type { BoardId, GameId } from "@/core/types";
import { startSoundtrack, type Soundtrack } from "./sound";

// Only loaded when somebody opens it.
const FilmPlayer = dynamic(() => import("./FilmPlayer"));

/** The button that opens a game's how-to-play video. */
export function HowToPlay({
  game,
  name,
  description,
  rules,
  withRules = false,
  children,
  ...button
}: {
  game: GameId | BoardId;
  name: string;
  description: string;
  /** The written rules, for people who would rather read. */
  rules: ReactNode;
  /** Shows the written rules under the video on every screen, not only on a phone. */
  withRules?: boolean;
} & ComponentProps<"button">) {
  const [open, setOpen] = useState<{ soundtrack?: Soundtrack }>();
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen({ soundtrack: startSoundtrack(game) })}
        {...button}
      >
        <svg viewBox="0 0 24 24" aria-hidden className="size-6 shrink-0">
          <circle cx="12" cy="12" r="12" className="fill-primary" />
          <path
            d="M9.5 7.5v9l7-4.5Z"
            fill="#fff"
            stroke="#fff"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
        {children}
      </button>
      {open && (
        <FilmPlayer
          game={game}
          name={name}
          description={description}
          rules={rules}
          withRules={withRules}
          soundtrack={open.soundtrack}
          onClose={() => setOpen(undefined)}
        />
      )}
    </>
  );
}
