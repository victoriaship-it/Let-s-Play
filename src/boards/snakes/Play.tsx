"use client";

import { useState } from "react";
import type { PlayProps } from "../board";
import { DiceControls, useDie } from "../Die";
import { TableLayout } from "../TableLayout";
import { Token } from "../Token";
import { useAfter } from "../useAfter";
import { LADDERS, move, pathOf, roll, SNAKES, type SnakesState } from "./rules";

type Spot = readonly [x: number, y: number];
const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** The middle of a square. The numbers go left to right, then right to left, from the bottom up. */
function spotOf(square: number): Spot {
  const row = Math.floor((square - 1) / 10);
  const along = (square - 1) % 10;
  return [(row % 2 ? 9 - along : along) + 0.5, 9.5 - row];
}

function Ladder({ from, to }: { from: number; to: number }) {
  const [x1, y1] = spotOf(from);
  const [x2, y2] = spotOf(to);
  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const rungs = Math.round(length / 0.42);
  return (
    <g transform={`translate(${x1} ${y1}) rotate(${angle})`} {...line} stroke="#8d5a34">
      <path d={`M-.1-.2H${length + 0.1}M-.1.2H${length + 0.1}`} strokeWidth=".11" />
      <path
        d={Array.from({ length: rungs }, (_, i) => {
          const x = ((i + 0.5) * length) / rungs;
          return `M${x}-.2V.2`;
        }).join("")}
        strokeWidth=".08"
      />
    </g>
  );
}

const SKINS = [
  ["#38b3b1", "#58cdcb"],
  ["#ef7a54", "#ff9470"],
  ["#5540b0", "#907ad6"],
] as const;

function Snake({ head, tail, skin }: { head: number; tail: number; skin: number }) {
  const [x1, y1] = spotOf(head);
  const [x2, y2] = spotOf(tail);
  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const bends = Math.max(2, Math.round(length / 1.1));
  const step = length / bends;
  const body = Array.from(
    { length: bends },
    (_, i) => `q${step / 2} ${i % 2 ? 0.5 : -0.5} ${step} 0`,
  ).join("");
  const [dark, light] = SKINS[skin % SKINS.length]!;
  return (
    <g transform={`translate(${x1} ${y1}) rotate(${angle})`}>
      <path d={`M0 0${body}`} {...line} stroke={dark} strokeWidth=".32" />
      <path d={`M0 0${body}`} {...line} stroke={light} strokeWidth=".12" strokeDasharray=".01 .3" />
      <path
        d="M-.2 0h-.28m0 0-.12-.08m.12.080-.12.080"
        {...line}
        stroke="#e0483e"
        strokeWidth=".06"
      />
      <ellipse rx=".32" ry=".27" fill={dark} />
      {[-0.12, 0.12].map((y) => (
        <g key={y}>
          <circle cx="-.1" cy={y} r=".09" fill="#fff" />
          <circle cx="-.13" cy={y} r=".045" fill="#2c2a4a" />
        </g>
      ))}
    </g>
  );
}

const SQUARES = Array.from({ length: 100 }, (_, i) => i + 1);

function Board() {
  return (
    <>
      <rect width="10" height="10" rx=".35" fill="#fff" />
      <clipPath id="snakes-board">
        <rect width="10" height="10" rx=".35" />
      </clipPath>
      <g clipPath="url(#snakes-board)">
        {SQUARES.map((n) => {
          const [x, y] = spotOf(n);
          const dark = (Math.floor(x) + Math.floor(y)) % 2 === 0;
          return (
            <g key={n}>
              <rect
                x={x - 0.5}
                y={y - 0.5}
                width="1.01"
                height="1.01"
                fill={n === 100 ? "#ffcb52" : dark ? "#dabfff" : "#f0e9ff"}
              />
              <text x={x - 0.42} y={y - 0.2} fontSize=".27" fill="#2c2a4a" className="font-bold">
                {n}
              </text>
            </g>
          );
        })}
      </g>
      {Object.entries(LADDERS).map(([from, to]) => (
        <Ladder key={from} from={Number(from)} to={to} />
      ))}
      {Object.entries(SNAKES).map(([head, tail], i) => (
        <Snake key={head} head={Number(head)} tail={tail} skin={i} />
      ))}
    </>
  );
}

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
    turnKey: state,
    onRoll: (n) => commit(roll(state, n)),
  });
  useAfter(
    still && die !== null ? (path.length ? 400 : 1100) : null,
    () => (path.length ? setStep(0) : commit(move(state))),
    state,
  );
  useAfter(
    step === null ? null : jumps ? 900 : 200,
    () => {
      if (step! < path.length - 1) return setStep(step! + 1);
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
      detail={(s) => (shown[s] ? `On ${shown[s]}` : "At the start")}
      moodOf={(s) =>
        winner === s
          ? "laugh"
          : s === turn && jumps
            ? path.at(-1)! > path.at(-2)!
              ? "laugh"
              : "worried"
            : "smile"
      }
      controls={<DiceControls die={dice} seat={seat} ready={still && die === null} todo="Moving" />}
    >
      <svg
        viewBox="0 0 10 11"
        role="img"
        aria-label={`Snakes and Ladders board. ${seats.map((s, i) => `${s.name}: ${shown[i] || "start"}`).join(", ")}.`}
        className="mx-auto block w-full max-w-[calc((100dvh-13rem)*.909)] max-lg:max-w-lg"
      >
        <Board />
        <text x="0" y="10.67" fontSize=".42" fill="#2c2a4a" className="font-bold">
          Start
        </text>
        {/* Whoever is playing is drawn last, so they are on top. */}
        {seats
          .map((s, i) => ({ s, i }))
          .sort((a, b) => Number(a.i === turn) - Number(b.i === turn))
          .map(({ s, i }) => {
            const square = shown[i]!;
            const together = shown.flatMap((other, seat) => (other === square ? [seat] : []));
            const shift = together.indexOf(i) - (together.length - 1) / 2;
            const [x, y] = square ? spotOf(square) : [2.9, 10.52];
            return (
              <g
                key={i}
                style={{
                  transform: `translate(${x + shift * (square ? 0.28 : 0.95)}px, ${y}px)`,
                  transition: `transform ${jumps && i === turn ? 800 : 190}ms ease-in-out`,
                }}
              >
                <Token look={s.look} size={0.88} />
              </g>
            );
          })}
      </svg>
    </TableLayout>
  );
}
