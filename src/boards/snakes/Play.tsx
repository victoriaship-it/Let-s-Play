"use client";

import { useState } from "react";
import { playSound } from "@/core/sound";
import { thinkingMs, type PlayProps } from "../board";
import { DiceControls, useDie } from "../Die";
import { TableLayout } from "../TableLayout";
import { Token } from "../Token";
import { WoodFrame } from "../WoodFrame";
import { useAfter } from "../useAfter";
import { Board, spotOf } from "./Board";
import { move, pathOf, roll, type SnakesState } from "./rules";

export function Play({ seats, state, commit }: PlayProps<SnakesState>) {
  const { at, turn, die, winner } = state;
  const seat = seats[turn]!;
  const over = winner !== null;
  /** How far along its path the piece is. */
  const [step, setStep] = useState<number | null>(null);
  const still = step === null && !over;
  const path = die === null ? [] : pathOf(state);
  const jumps = step === path.length - 1 && die !== null && path.length > die;

  const dice = useDie({
    ready: still && die === null,
    bot: seat.bot,
    waitMs: thinkingMs(seats, 900),
    turnKey: state,
    onRoll: ([n]) => commit(roll(state, n!)),
  });
  const goTo = (next: number) => {
    if (next === die) playSound(path[next]! > path[next - 1]! ? "climb" : "snake");
    else if (next === path.length - 1 && !seat.bot) playSound("step");
    setStep(next);
  };
  useAfter(
    still && die !== null ? (path.length ? 400 : 1100) : null,
    () => (path.length ? goTo(0) : commit(move(state))),
    state,
  );
  useAfter(
    step === null ? null : jumps ? 900 : 200,
    () => {
      if (step! < path.length - 1) return goTo(step! + 1);
      setStep(null);
      commit(move(state));
    },
    step,
  );

  const shown = at.map((square, s) => (step !== null && s === turn ? path[step]! : square));
  return (
    <TableLayout
      seats={seats}
      turn={turn}
      over={over}
      note={state.note}
      detail={(s) => (shown[s] ? `On ${shown[s]}` : seats.length > 2 ? "Start" : "At the start")}
      moodOf={(s) =>
        winner === s
          ? "laugh"
          : s === turn && jumps
            ? path.at(-1)! > path.at(-2)!
              ? "laugh"
              : "worried"
            : "smile"
      }
      big
      controls={<DiceControls die={dice} seat={seat} ready={still && die === null} todo="Moving" />}
    >
      <WoodFrame
        viewBox="0 0 10 11"
        className="max-sm:max-w-[max(17rem,calc((100dvh-16.5rem)*.909))] sm:max-lg:max-w-[clamp(24rem,calc((100dvh-27rem)*.909),42rem)] lg:max-w-[calc((100dvh-12.5rem)*.909)]"
        board={
          <>
            <Board />
            <rect y="10" width="10" height="1" fill="#efe9fb" stroke="#6b5a94" strokeWidth=".025" />
            <text x=".25" y="10.67" fontSize=".42" fill="#2c2a4a" className="font-bold">
              Start
            </text>
          </>
        }
      >
        <svg
          viewBox="0 0 10 11"
          role="img"
          aria-label={`Snakes and Ladders board. ${seats.map((s, i) => `${s.name}: ${shown[i] || "start"}`).join(", ")}.`}
          className="block size-full overflow-visible"
        >
          {/* Whoever is playing is drawn last, so they are on top. */}
          {seats
            .map((s, i) => ({ s, i }))
            .sort((a, b) => Number(a.i === turn) - Number(b.i === turn))
            .map(({ s, i }) => {
              const square = shown[i]!;
              const together = shown.flatMap((other, seat) => (other === square ? [seat] : []));
              const shift = together.indexOf(i) - (together.length - 1) / 2;
              const [x, y] = square ? spotOf(square) : [3.2, 10.52];
              return (
                <g
                  key={i}
                  style={{
                    transform: `translate(${x + shift * (square ? 0.28 : 0.95)}px, ${y}px)`,
                    transition: `transform ${jumps && i === turn ? 800 : 190}ms ease-in-out`,
                  }}
                >
                  <Token look={s.look} size={0.84} raised />
                </g>
              );
            })}
        </svg>
      </WoodFrame>
    </TableLayout>
  );
}
