"use client";

import { useState } from "react";
import { forYou, type PlayProps } from "../board";
import { TableLayout } from "../TableLayout";
import { useAfter } from "../useAfter";
import { chooseMove, movable, move, ownerOf, sow, sowPath, type AyoState } from "./rules";

/** The other side's holes run backwards, because the seeds go round. */
const ROWS = [
  [11, 10, 9, 8, 7, 6],
  [0, 1, 2, 3, 4, 5],
];
/** Where seeds lie in a hole. They spread out from the middle, and the later ones lie on top. */
const seedAt = (i: number): [number, number] => {
  const angle = i * 2.4;
  const far = Math.min(26, 8.5 * Math.sqrt(i));
  return [50 + Math.cos(angle) * far, 50 + Math.sin(angle) * far];
};
const SEED_COLOURS = ["#e8e2f4", "#cfc6e2", "#f7f4fd"];

export function Play({ seats, state, commit }: PlayProps<AyoState>) {
  const { turn, winner } = state;
  const seat = seats[turn]!;
  const over = winner !== null;
  /** The hole being shared out, and how many of its seeds have dropped. */
  const [hand, setHand] = useState<{ from: number; dropped: number } | null>(null);
  const still = hand === null && !over;
  const options = movable(state);

  const path = hand ? sowPath(state.holes, hand.from) : [];
  const done = hand !== null && hand.dropped === path.length;
  const taken = done ? sow(state.holes, hand.from).taken : [];
  const holes = [...state.holes];
  if (hand) {
    holes[hand.from] = 0;
    for (const hole of path.slice(0, hand.dropped)) holes[hole]!++;
  }

  useAfter(
    still && seat.bot ? 1100 : null,
    () => setHand({ from: chooseMove(state), dropped: 0 }),
    state,
  );
  useAfter(
    hand === null ? null : done ? (taken.length ? 1000 : 350) : 260,
    () => {
      if (!done) return setHand({ ...hand!, dropped: hand!.dropped + 1 });
      setHand(null);
      commit(move(state, hand!.from));
    },
    hand,
  );

  const yours = still && !seat.bot;
  const row = turn === 0 ? "bottom" : "top";
  const next = over
    ? ""
    : seat.bot
      ? `${seat.name} is thinking.`
      : `${seat.name}, tap a hole in the ${row} row.`;
  return (
    <TableLayout
      seats={seats}
      turn={turn}
      over={over}
      note={hand ? `${seat.name} is sharing ${path.length} seeds.` : `${state.note} ${next}`.trim()}
      detail={(s) => `${state.won[s as 0 | 1]} seeds`}
      moodOf={(s) =>
        winner === s ? "laugh" : taken.length ? (s === turn ? "laugh" : "worried") : "smile"
      }
      stacked
      controls={null}
    >
      <div
        role="group"
        aria-label="Ayo board"
        className="grid gap-2 rounded-[2rem] bg-[#8d5a34] p-2 shadow-[inset_0_-.6rem_0_#6b3f22] max-lg:pb-5 sm:rounded-[3rem] sm:p-5 sm:pb-8"
      >
        {ROWS.map((holesInRow, r) => (
          <div key={r} className="grid grid-cols-6 gap-1.5 sm:gap-3">
            {holesInRow.map((hole) => {
              const count = holes[hole]!;
              const can = yours && options.includes(hole);
              const landed = hand !== null && path[hand.dropped - 1] === hole;
              return (
                <button
                  key={hole}
                  type="button"
                  disabled={!can}
                  aria-label={forYou(
                    `${seats[ownerOf(hole)]!.name}'s hole ${(hole % 6) + 1}: ${count} ${count === 1 ? "seed" : "seeds"}`,
                  )}
                  onClick={() => setHand({ from: hole, dropped: 0 })}
                  className={`flex items-center gap-1 rounded-full text-white ${r === 0 ? "flex-col" : "flex-col-reverse"} ${can ? "" : "cursor-default"}`}
                >
                  <span className="font-display text-lg leading-none tabular-nums sm:text-2xl">
                    {count}
                  </span>
                  <svg viewBox="0 0 100 130" aria-hidden className="block w-full">
                    <rect
                      x="4"
                      y="4"
                      width="92"
                      height="122"
                      rx="46"
                      fill={taken.includes(hole) ? "#38b3b1" : "#4a2a17"}
                      stroke={can || landed ? "#fff" : "#6b3f22"}
                      strokeWidth="6"
                    />
                    <g transform="translate(0 15)">
                      {Array.from({ length: count }, (_, i) => {
                        const [x, y] = seedAt(i);
                        return (
                          <circle
                            key={i}
                            cx={x}
                            cy={y}
                            r="9"
                            fill={SEED_COLOURS[i % 3]}
                            stroke="#2c2a4a"
                            strokeOpacity=".35"
                            strokeWidth="1.5"
                          />
                        );
                      })}
                    </g>
                  </svg>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </TableLayout>
  );
}
