"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { playSound } from "@/core/sound";
import type { Seat } from "@/core/types";
import { rollDie } from "./board";
import { useAfter } from "./useAfter";

const ROLL_MS = 650;
const DOTS: Record<number, [number, number][]> = {
  1: [[50, 50]],
  2: [
    [28, 28],
    [72, 72],
  ],
  3: [
    [26, 26],
    [50, 50],
    [74, 74],
  ],
  4: [
    [28, 28],
    [72, 28],
    [28, 72],
    [72, 72],
  ],
  5: [
    [26, 26],
    [74, 26],
    [50, 50],
    [26, 74],
    [74, 74],
  ],
  6: [
    [28, 24],
    [72, 24],
    [28, 50],
    [72, 50],
    [28, 76],
    [72, 76],
  ],
};

/** The dice as you see it from above, 100 wide. */
export const DieFace = ({ face }: { face: number }) => (
  <>
    <defs>
      <linearGradient id="die-top" x1="0" y1="0" x2=".6" y2="1">
        <stop offset="0" stopColor="#fff" />
        <stop offset="1" stopColor="#e6e1ee" />
      </linearGradient>
      <radialGradient id="die-dot" cx=".5" cy=".75" r=".75">
        <stop offset="0" stopColor="#5a5670" />
        <stop offset="1" stopColor="#0f0d1a" />
      </radialGradient>
    </defs>
    {/* The front side, under the top one. */}
    <rect x="3" y="5" width="94" height="93" rx="20" fill="#a79fb8" />
    <rect x="3" y="2" width="94" height="86" rx="20" fill="url(#die-top)" />
    <rect x="5" y="4" width="90" height="82" rx="18" fill="none" stroke="#fff" strokeWidth="2" />
    <g transform="translate(4 -1) scale(.92)">
      {DOTS[face]!.map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r="9.500" fill="url(#die-dot)" />
      ))}
    </g>
  </>
);

/** Rolls the dice for whoever's turn it is. Characters press it for themselves. */
export function useDie({
  ready,
  bot,
  waitMs,
  turnKey,
  onRoll,
  count = 1,
}: {
  /** Somebody has to roll now. */
  ready: boolean;
  bot: boolean;
  /** How long a character waits before rolling. */
  waitMs: number;
  /** Changes with every move, so a character knows it has to roll again. */
  turnKey: unknown;
  onRoll: (dice: number[]) => void;
  count?: 1 | 2;
}) {
  const [rolling, setRolling] = useState(false);
  const [faces, setFaces] = useState(() => Array<number>(count).fill(6));

  useEffect(() => {
    if (!rolling) return;
    const spin = setInterval(() => setFaces((now) => now.map((n, i) => ((n + i) % 6) + 1)), 80);
    return () => clearInterval(spin);
  }, [rolling]);
  useAfter(
    rolling ? ROLL_MS : null,
    () => {
      const dice = Array.from({ length: count }, () => rollDie());
      setRolling(false);
      setFaces(dice);
      onRoll(dice);
    },
    rolling,
  );
  const spin = () => {
    // Characters are quiet, so only your own dice is heard.
    if (!bot) playSound("roll");
    setRolling(true);
  };
  useAfter(ready && bot && !rolling ? waitMs : null, spin, turnKey);

  return { rolling, faces, roll: () => ready && !rolling && spin() };
}

/** The dice with its button. `todo` is what a person has to do when it isn't to roll. */
export function DiceControls({
  die: { rolling, faces, roll },
  seat,
  ready,
  todo,
  choice,
}: {
  die: ReturnType<typeof useDie>;
  seat: Seat;
  ready: boolean;
  todo: string;
  /** With two dice, the numbers are played one by one. */
  choice?: {
    /** What the dice show, if they were rolled before the page was opened. */
    faces: number[];
    left: number[];
    /** The number the next piece will take. */
    using: number | null;
    /** The numbers that can be tapped. */
    open: number[];
    onUse: (n: number) => void;
  };
}) {
  const label = seat.bot
    ? `${seat.name} is playing`
    : rolling
      ? "Rolling"
      : ready
        ? "Roll the dice"
        : todo;
  const shown = choice && !rolling ? choice.faces : faces;
  const rest = [...(choice?.left ?? [])];
  const playing = rest.length > 0 && !rolling;
  const picture = `shrink-0 drop-shadow-[0_4px_4px_rgba(23,21,43,.35)] ${shown.length > 1 ? "size-13 lg:size-20" : "size-14 lg:size-24"} ${rolling ? "die-rolling" : ""}`;
  return (
    <div className="flex items-center gap-4 lg:flex-col lg:items-stretch">
      <div className="flex shrink-0 gap-2 lg:gap-3 lg:self-center">
        {shown.map((face, i) => {
          const waiting = rest.indexOf(face);
          if (waiting >= 0) rest.splice(waiting, 1);
          const drawing = (
            <svg
              viewBox="0 0 100 100"
              role="img"
              aria-label={rolling ? "The dice is rolling" : `The dice shows ${face}`}
              className={picture}
            >
              <DieFace face={face} />
            </svg>
          );
          if (playing && waiting >= 0 && choice!.open.includes(face)) {
            return (
              <button
                key={i}
                type="button"
                aria-label={`Use the ${face}`}
                aria-pressed={choice!.using === face}
                onClick={() => choice!.onUse(face)}
                className="cursor-pointer rounded-2xl p-1 aria-pressed:bg-accent aria-pressed:outline-3 aria-pressed:outline-primary"
              >
                {drawing}
              </button>
            );
          }
          return (
            <span
              key={i}
              className={`${choice ? "p-1" : ""} ${playing && waiting < 0 ? "opacity-30" : ""}`}
            >
              {drawing}
            </span>
          );
        })}
      </div>
      <Button
        className="min-h-14 min-w-0 flex-1 text-lg"
        disabled={seat.bot || rolling || !ready}
        onClick={roll}
      >
        <span className="min-w-0 truncate">{label}</span>
      </Button>
    </div>
  );
}
