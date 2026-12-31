"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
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

/** Rolls the die for whoever's turn it is. Characters press it for themselves. */
export function useDie({
  ready,
  bot,
  turnKey,
  onRoll,
}: {
  /** Somebody has to roll now. */
  ready: boolean;
  bot: boolean;
  /** Changes with every move, so a character knows it has to roll again. */
  turnKey: unknown;
  onRoll: (die: number) => void;
}) {
  const [rolling, setRolling] = useState(false);
  const [face, setFace] = useState(6);

  useEffect(() => {
    if (!rolling) return;
    const spin = setInterval(() => setFace((now) => (now % 6) + 1), 80);
    return () => clearInterval(spin);
  }, [rolling]);
  useAfter(
    rolling ? ROLL_MS : null,
    () => {
      const die = rollDie();
      setRolling(false);
      setFace(die);
      onRoll(die);
    },
    rolling,
  );
  useAfter(ready && bot && !rolling ? 900 : null, () => setRolling(true), turnKey);

  return { rolling, face, roll: () => ready && !rolling && setRolling(true) };
}

/** The die with its button. `todo` is what a person has to do when it isn't to roll. */
export function DiceControls({
  die: { rolling, face, roll },
  seat,
  ready,
  todo,
}: {
  die: ReturnType<typeof useDie>;
  seat: Seat;
  ready: boolean;
  todo: string;
}) {
  const label = seat.bot
    ? `${seat.name} is playing`
    : rolling
      ? "Rolling"
      : ready
        ? "Roll the die"
        : todo;
  return (
    <div className="flex items-center gap-4 lg:flex-col lg:items-stretch">
      <svg
        viewBox="0 0 100 100"
        role="img"
        aria-label={rolling ? "The die is rolling" : `The die shows ${face}`}
        className={`size-14 shrink-0 lg:size-24 lg:self-center ${rolling ? "die-rolling" : ""}`}
      >
        <rect
          x="3"
          y="3"
          width="94"
          height="94"
          rx="22"
          fill="#fff"
          stroke="#2c2a4a"
          strokeWidth="5"
        />
        {DOTS[face]!.map(([x, y]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r="9" fill="#2c2a4a" />
        ))}
      </svg>
      <Button
        className="min-h-14 min-w-0 flex-1 text-lg"
        disabled={seat.bot || rolling || !ready}
        onClick={roll}
      >
        <span className="truncate">{label}</span>
      </Button>
    </div>
  );
}
