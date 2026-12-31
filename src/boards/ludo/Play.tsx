"use client";

import { useState } from "react";
import { playSound } from "@/core/sound";
import { thinkingMs, type PlayProps } from "../board";
import { Counter } from "../Counter";
import { DiceControls, useDie } from "../Die";
import { TableLayout } from "../TableLayout";
import { useAfter } from "../useAfter";
import { WoodFrame } from "../WoodFrame";
import { Board, COLOURS, spotOf } from "./Board";
import {
  caught,
  chooseMove,
  cornersFor,
  finish,
  HOME,
  landing,
  move,
  options,
  roll,
  withTwoDice,
  YARD,
  type LudoMove,
  type LudoState,
} from "./rules";

export function Play({ seats, state: saved, commit }: PlayProps<LudoState>) {
  const state = withTwoDice(saved);
  const { pieces, turn, rolled, left, winner } = state;
  const corners = cornersFor(seats.length);
  const seat = seats[turn]!;
  const over = winner !== null;
  const moves = options(state);
  /** The piece that is walking to its new square. */
  const [walk, setWalk] = useState<(LudoMove & { steps: number }) | null>(null);
  const still = walk === null && !over;
  const ready = still && !left.length;

  const dice = useDie({
    count: 2,
    ready,
    bot: seat.bot,
    waitMs: thinkingMs(seats, 900),
    turnKey: saved,
    onRoll: (numbers) => commit(roll(state, numbers)),
  });
  const begin = (choice: LudoMove) =>
    setWalk({ ...choice, steps: pieces[turn]![choice.piece]! + 1 });

  useAfter(still && left.length && !moves.length ? 1700 : null, () => commit(finish(state)), saved);
  // Only the characters move by themselves. People always tap the piece they want.
  useAfter(
    still && seat.bot && moves.length ? thinkingMs(seats, 900) : null,
    () => begin(chooseMove(state)),
    saved,
  );
  useAfter(
    walk ? 190 : null,
    () => {
      const { steps, ...choice } = walk!;
      if (steps < landing(pieces[turn]![choice.piece]!, choice.by)!)
        return setWalk({ ...walk!, steps: steps + 1 });
      if (caught(state, choice).length) playSound("caught");
      else if (steps === HOME) playSound("home");
      else if (!seat.bot) playSound("step");
      setWalk(null);
      commit(move(state, choice));
    },
    walk,
  );

  const choosing = still && !seat.bot && moves.length > 0;
  const open = [...new Set(moves.map(({ by }) => by))];
  /** The number somebody tapped. Until then, it is the first one that can be used. */
  const [tapped, setTapped] = useState<number | null>(null);
  const using = !choosing ? null : tapped && open.includes(tapped) ? tapped : open[0]!;
  const movers = moves.filter(({ by }) => by === using);
  const other = open.find((n) => n !== using);
  const what = `Tap a piece to move ${using}${other ? `, or tap the ${other}` : ""}.`;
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
      note={choosing ? what : state.note}
      detail={(s) => `${pieces[s]!.filter((steps) => steps === HOME).length} home`}
      colour={(s) => COLOURS[corners[s]!]!}
      moodOf={(s) => (winner === s ? "laugh" : s === turn ? "smug" : "smile")}
      big
      controls={
        <DiceControls
          die={dice}
          seat={seat}
          ready={ready}
          todo={choosing ? "Tap a piece" : walk ? "Moving" : "No move"}
          choice={{ faces: rolled, left, using, open: choosing ? open : [], onUse: setTapped }}
        />
      }
    >
      <WoodFrame
        viewBox="0 0 15 15"
        className="sm:max-lg:max-w-[clamp(24rem,calc(100dvh-27rem),42rem)] lg:max-w-[calc(100dvh-12.5rem)]"
        board={<Board seats={seats} corners={corners} />}
      >
        <svg
          viewBox="0 0 15 15"
          role="group"
          aria-label="Ludo board"
          className="block size-full overflow-visible"
        >
          {/* Where each piece would stop. */}
          {movers.map(({ piece, by }) => {
            const to = landing(pieces[turn]![piece]!, by)!;
            const [x, y] = spotOf(corners[turn]!, to, piece);
            return (
              <circle
                key={piece}
                cx={x + 0.5}
                cy={y + 0.5}
                r=".33"
                fill={COLOURS[corners[turn]!]}
                fillOpacity=".35"
                stroke="#17152b"
                strokeWidth=".07"
                strokeDasharray=".16 .12"
              />
            );
          })}
          {shown.map(({ s, piece, at, spot }) => {
            const together = shown.filter((o) => o.spot[0] === spot[0] && o.spot[1] === spot[1]);
            const place = together.findIndex((o) => o.s === s && o.piece === piece);
            const shift = (place - (together.length - 1) / 2) * 0.26;
            const mover = s === turn ? movers.find((m) => m.piece === piece) : undefined;
            const active = !!mover;
            const choose = mover ? () => begin(mover) : undefined;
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
                <Counter colour={COLOURS[corners[s]!]!} />
              </g>
            );
          })}
        </svg>
      </WoodFrame>
    </TableLayout>
  );
}
