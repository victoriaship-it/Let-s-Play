"use client";

import { useState } from "react";
import { playSound } from "@/core/sound";
import { forYou, type PlayProps } from "../board";
import { TableLayout } from "../TableLayout";
import { useAfter } from "../useAfter";
import { Hole, Plank, Store, WoodPaint } from "./Wood";
import { chooseMove, movable, move, ownerOf, sow, sowPath, type AyoState } from "./rules";

/** The other side's holes run backwards, because the seeds go round. */
const ROWS = [
  [11, 10, 9, 8, 7, 6],
  [0, 1, 2, 3, 4, 5],
];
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
      if (!done) {
        const dropped = hand!.dropped + 1;
        const last = dropped === path.length && sow(state.holes, hand!.from).taken.length > 0;
        if (last) playSound("capture");
        else if (!seat.bot) playSound("seed");
        return setHand({ ...hand!, dropped });
      }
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
      note={
        hand
          ? `${seat.name} is sharing ${path.length} ${path.length === 1 ? "seed" : "seeds"}.`
          : `${state.note} ${next}`.trim()
      }
      detail={(s) => `${state.won[s as 0 | 1]} seeds`}
      moodOf={(s) =>
        winner === s ? "laugh" : taken.length ? (s === turn ? "laugh" : "worried") : "smile"
      }
      stacked
      controls={null}
    >
      <WoodPaint />
      {/* The dark edge and the shadow make it stand on the table like a thick piece of wood. */}
      <div
        role="group"
        aria-label="Ayo board"
        className="relative overflow-hidden rounded-[1.75rem] px-3 pt-6 pb-9 shadow-[0_.9rem_1.2rem_-.5rem_rgba(23,21,43,.45)] max-sm:-mx-3 sm:rounded-[2.5rem] sm:px-6 lg:grid lg:grid-cols-[7rem_minmax(0,1fr)_7rem] lg:items-stretch lg:gap-5 lg:pt-9 lg:pb-12"
      >
        <Plank />
        <span
          aria-hidden
          className="absolute inset-0 rounded-[inherit] shadow-[inset_0_2px_0_rgba(255,226,190,.55),inset_0_-.8rem_0_#4f2c14,inset_0_-.95rem_.1rem_rgba(255,226,190,.25)]"
        />
        <Won count={state.won[1]} name={seats[1]!.name} />
        <div className="relative grid gap-2 py-3 lg:gap-4 lg:py-0">
          {ROWS.map((holesInRow, r) => (
            <div key={r} className="grid grid-cols-6 gap-1 sm:gap-3">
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
                    className={`flex items-center gap-1 rounded-3xl text-[#ffe9cf] ${r === 0 ? "flex-col" : "flex-col-reverse"} ${can ? "transition-transform hover:scale-105" : "cursor-default"}`}
                  >
                    <span className="font-display text-xl leading-none tabular-nums [text-shadow:0_2px_2px_#3b1f0d] sm:text-2xl">
                      {count}
                    </span>
                    <svg viewBox="0 0 100 100" aria-hidden className="block w-full">
                      <Hole
                        count={count}
                        ring={
                          taken.includes(hole)
                            ? "#58cdcb"
                            : landed
                              ? "#fff"
                              : can
                                ? "#ffe3bd"
                                : undefined
                        }
                      />
                    </svg>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <Won count={state.won[0]} name={seats[0]!.name} />
      </div>
    </TableLayout>
  );
}

/**
 * The seeds somebody has won. On a phone it lies along their side of the board, and on a laptop it
 * is at the end, as on many real boards.
 */
function Won({ count, name }: { count: number; name: string }) {
  return (
    <div role="img" aria-label={forYou(`${name} has won ${count} seeds`)} className="relative">
      <svg viewBox="0 0 520 66" className="block w-full lg:hidden">
        <Store count={count} width={520} height={66} />
      </svg>
      <svg
        viewBox="0 0 110 270"
        preserveAspectRatio="xMidYMid meet"
        className="size-full max-lg:hidden"
      >
        <Store count={count} width={110} height={270} />
      </svg>
    </div>
  );
}
