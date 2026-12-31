"use client";

import { useState } from "react";
import { Token } from "../Token";
import type { PlayProps } from "../board";
import { DiceControls, useDie } from "../Die";
import { TableLayout } from "../TableLayout";
import { useAfter } from "../useAfter";
import {
  chooseMove,
  cornersFor,
  HOME,
  isSafe,
  landing,
  movable,
  move,
  pass,
  roll,
  YARD,
  type LudoState,
} from "./rules";

type Spot = readonly [x: number, y: number];

/** The top left corner, going clockwise. The other corners are the same, turned round. */
const COLOURS = ["#ff9470", "#58cdcb", "#ffcb52", "#6a4fcf"];
const QUARTER: Spot[] = [
  [1, 6],
  [2, 6],
  [3, 6],
  [4, 6],
  [5, 6],
  [6, 5],
  [6, 4],
  [6, 3],
  [6, 2],
  [6, 1],
  [6, 0],
  [7, 0],
  [8, 0],
];
const turned = ([x, y]: Spot, times: number): Spot =>
  times === 0 ? [x, y] : turned([14 - y, x], times - 1);
const ROAD = Array.from({ length: 52 }, (_, i) => turned(QUARTER[i % 13]!, Math.floor(i / 13)));
const YARD_AT: Spot[] = [
  [0, 0],
  [9, 0],
  [9, 9],
  [0, 9],
];
const PARKING: Spot[] = [
  [0.75, 0.75],
  [3.25, 0.75],
  [0.75, 3.25],
  [3.25, 3.25],
];

function spotOf(corner: number, steps: number, piece: number): Spot {
  if (steps === YARD) {
    const [x, y] = YARD_AT[corner]!;
    const [dx, dy] = PARKING[piece]!;
    return [x + 0.5 + dx, y + 0.5 + dy];
  }
  if (steps >= 51) return turned([steps - 50, 7], corner);
  return ROAD[(corner * 13 + steps) % 52]!;
}

const STAR = "M0-.3.09-.1.3-.08.14.06.19.27 0 .16-.19.27-.14.06-.3-.08-.09-.1Z";

function Board({ seats, corners }: Pick<PlayProps<LudoState>, "seats"> & { corners: number[] }) {
  return (
    <>
      <rect width="15" height="15" rx=".7" fill="#e3d6fb" />
      {COLOURS.map((colour, corner) => {
        const [x, y] = YARD_AT[corner]!;
        const seat = seats[corners.indexOf(corner)];
        return (
          <g key={colour}>
            <rect x={x + 0.1} y={y + 0.1} width="5.8" height="5.8" rx=".8" fill={colour} />
            <rect x={x + 0.6} y={y + 0.6} width="4.800" height="4.800" rx=".7" fill="#fff" />
            {PARKING.map(([dx, dy]) => (
              <circle
                key={`${dx}${dy}`}
                cx={x + 1 + dx}
                cy={y + 1 + dy}
                r=".62"
                fill={colour}
                fillOpacity=".3"
              />
            ))}
            {seat && <Token look={seat.look} x={x + 3} y={y + 3} size={2.1} />}
          </g>
        );
      })}
      {ROAD.map(([x, y], i) => {
        const start = i % 13 === 0;
        return (
          <g key={i}>
            <rect
              x={x + 0.05}
              y={y + 0.05}
              width=".9"
              height=".9"
              rx=".16"
              fill={start ? COLOURS[i / 13] : "#fff"}
            />
            {isSafe(i) && (
              <path
                d={STAR}
                transform={`translate(${x + 0.5} ${y + 0.5})`}
                fill={start ? "#fff" : "#b79cf5"}
              />
            )}
          </g>
        );
      })}
      {COLOURS.map((colour, corner) => (
        <g key={colour}>
          {[1, 2, 3, 4, 5].map((step) => {
            const [x, y] = turned([step, 7], corner);
            return (
              <rect
                key={step}
                x={x + 0.05}
                y={y + 0.05}
                width=".9"
                height=".9"
                rx=".16"
                fill={colour}
              />
            );
          })}
          <path
            d="M6 6v3l1.500-1.500Z"
            fill={colour}
            transform={`rotate(${corner * 90} 7.5 7.5)`}
          />
        </g>
      ))}
    </>
  );
}

export function Play({ seats, state, commit }: PlayProps<LudoState>) {
  const { pieces, turn, die, winner } = state;
  const corners = cornersFor(seats.length);
  const seat = seats[turn]!;
  const over = winner !== null;
  const options = movable(state);
  /** The piece that is walking to its new square. */
  const [walk, setWalk] = useState<{ piece: number; steps: number } | null>(null);
  const still = walk === null && !over;

  const dice = useDie({
    ready: still && die === null,
    bot: seat.bot,
    turnKey: state,
    onRoll: (n) => commit(roll(state, n)),
  });
  const begin = (piece: number) => setWalk({ piece, steps: pieces[turn]![piece]! + 1 });

  useAfter(
    still && die !== null && !options.length ? 1500 : null,
    () => commit(pass(state)),
    state,
  );
  // Nothing to choose, or a character is choosing.
  useAfter(
    still && die !== null && (options.length === 1 || (seat.bot && options.length > 0))
      ? 700
      : null,
    () => begin(seat.bot ? chooseMove(state) : options[0]!),
    state,
  );
  useAfter(
    walk ? 190 : null,
    () => {
      const { piece, steps } = walk!;
      if (steps < landing(pieces[turn]![piece]!, die!)!)
        return setWalk({ piece, steps: steps + 1 });
      setWalk(null);
      commit(move(state, piece));
    },
    walk,
  );

  const choosing = still && die !== null && !seat.bot && options.length > 1;
  const shown = pieces.flatMap((mine, s) =>
    mine.map((steps, piece) => {
      const at = walk && s === turn && walk.piece === piece ? walk.steps : steps;
      return { s, piece, at, spot: spotOf(corners[s]!, at, piece) };
    }),
  );
  // Whoever is playing is drawn last, so their pieces are on top.
  shown.sort((a, b) => Number(a.s === turn) - Number(b.s === turn));

  return (
    <TableLayout
      seats={seats}
      turn={turn}
      over={over}
      note={choosing ? `${state.note} Choose a piece.` : state.note}
      detail={(s) => `${pieces[s]!.filter((steps) => steps === HOME).length} home`}
      colour={(s) => COLOURS[corners[s]!]!}
      moodOf={(s) => (winner === s ? "laugh" : s === turn ? "smug" : "smile")}
      controls={
        <DiceControls
          die={dice}
          seat={seat}
          ready={still && die === null}
          todo={choosing ? "Tap a piece" : "Moving"}
        />
      }
    >
      <svg
        viewBox="0 0 15 15"
        role="group"
        aria-label="Ludo board"
        className="mx-auto block w-full max-w-[calc(100dvh-13rem)] max-lg:max-w-lg"
      >
        <Board seats={seats} corners={corners} />
        {shown.map(({ s, piece, at, spot }) => {
          const together = shown.filter((o) => o.spot[0] === spot[0] && o.spot[1] === spot[1]);
          const place = together.findIndex((o) => o.s === s && o.piece === piece);
          const shift = (place - (together.length - 1) / 2) * 0.26;
          const active = choosing && s === turn && options.includes(piece);
          const choose = active ? () => begin(piece) : undefined;
          return (
            <g
              key={`${s}-${piece}`}
              style={{
                transform: `translate(${spot[0] + 0.5 + shift}px, ${spot[1] + 0.5}px)`,
                transition: `transform ${at === YARD ? 600 : 180}ms ease-out`,
              }}
              {...(active && {
                role: "button",
                tabIndex: 0,
                "aria-label": at === YARD ? "Bring a piece out" : `Move piece ${piece + 1}`,
                onClick: choose,
                onKeyDown: (event) => {
                  if (event.key !== "Enter" && event.key !== " ") return;
                  event.preventDefault();
                  choose!();
                },
                className: "guest cursor-pointer",
              })}
            >
              {active && (
                <>
                  <circle r="1" fill="transparent" />
                  <circle
                    r=".62"
                    fill="none"
                    stroke="#2c2a4a"
                    strokeWidth=".12"
                    className="twinkle"
                  />
                </>
              )}
              <circle r=".4" fill={COLOURS[corners[s]!]} stroke="#2c2a4a" strokeWidth=".09" />
              <circle r=".17" fill="#fff" />
            </g>
          );
        })}
      </svg>
    </TableLayout>
  );
}
