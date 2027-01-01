"use client";

import { useEffect, useState } from "react";
import { BOARD_FIELD, BOARDS } from "@/components/art/boards";
import { Champion } from "@/components/art/Champion";
import { Auntie } from "@/components/Auntie";
import { Button } from "@/components/Button";
import { Confetti } from "@/components/Confetti";
import { Face } from "@/components/PlayerFace";
import { RoundControls } from "@/components/RoundControls";
import { Actions, Screen, StageContext } from "@/components/Screen";
import { StageFrame } from "@/components/Stage";
import { HowToPlay } from "@/howto/HowToPlay";
import { useNight, useNightReady } from "@/core/session/store";
import { useSound } from "@/core/sound";
import type { BoardId, Table } from "@/core/types";
import { forYou, withNames, type Turned } from "./board";
import { BOARD_MODULES } from "./registry";
import { Setup } from "./Setup";
import { useAfter } from "./useAfter";

/** Boards that are easier to play on when they fill the window. */
const BIG_BOARDS: readonly BoardId[] = ["ludo", "snakes-and-ladders", "ayo", "last-card"];

/** One board or card game: who is at the table, the game itself, and who won. */
export function BoardGame({ id }: { id: BoardId }) {
  const { definition } = BOARD_MODULES[id];
  const ready = useNightReady();
  const slim = useNight((s) => !!s.tables[id]?.state) && BIG_BOARDS.includes(id);
  const list = (
    <ol className="grid list-decimal gap-2 pl-5">
      {definition.rules.map((rule) => (
        <li key={rule}>{rule}</li>
      ))}
    </ol>
  );
  const film = {
    game: id,
    name: definition.name,
    description: definition.short,
    rules: list,
    // The rules leave the side of the board while people play.
    withRules: true,
  };
  return (
    <StageFrame
      id={id}
      name={definition.name}
      field={BOARD_FIELD[id]}
      art={BOARDS[id]}
      viewBox="-30 6 260 196"
      slim={slim}
      list={list}
      help={
        <HowToPlay
          {...film}
          className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-sm font-bold max-sm:underline max-sm:underline-offset-4 max-sm:[&>svg]:hidden"
        >
          How to play
        </HowToPlay>
      }
      wideHelp={
        <HowToPlay
          {...film}
          className="mt-5 flex min-h-12 cursor-pointer items-center gap-3 rounded-full bg-surface pr-5 pl-3 font-bold"
        >
          Watch how to play
        </HowToPlay>
      }
    >
      <StageContext value={{}}>{ready && <AtTable id={id} />}</StageContext>
    </StageFrame>
  );
}

/** Long enough to see the last move. */
const LAST_LOOK_MS = 1600;

function AtTable({ id }: { id: BoardId }) {
  const { definition, start, Play } = BOARD_MODULES[id];
  const table = useNight((s) => s.tables[id]);
  const setTable = useNight((s) => s.setTable);
  const [showWinner, setShowWinner] = useState(false);
  const state = table?.state as Turned | null | undefined;
  const winner = state?.winner ?? null;

  useAfter(winner !== null && !showWinner ? LAST_LOOK_MS : null, () => setShowWinner(true), winner);

  const deal = ({ seats, quick, wins }: Omit<Table, "state">) => {
    setShowWinner(false);
    // Somebody else starts each time.
    const first = wins.reduce((sum, n) => sum + n, 0) % seats.length;
    setTable(id, { seats, quick, wins, state: start(seats.length, first, quick) });
  };

  if (!table || !state) {
    return (
      <Setup
        definition={definition}
        last={table}
        onStart={(seats, quick) => deal({ seats, quick, wins: seats.map(() => 0) })}
      />
    );
  }
  if (winner !== null && showWinner) {
    return (
      <Winner
        table={table}
        winner={winner}
        why={withNames(state.note, table.seats)}
        onAgain={() => deal(table)}
        onLeave={() => setTable(id, { ...table, state: null })}
      />
    );
  }

  const commit = (next: Turned) => {
    // The win is written down once, together with the move that made it.
    const wins = table.wins.map((n, seat) => (next.winner === seat ? n + 1 : n));
    setTable(id, { ...table, wins, state: next });
  };
  return (
    <>
      <Play seats={table.seats} state={state} commit={commit} />
      {/* Beside a big board, this sits under the dice. */}
      <div
        className={`mt-auto pt-2 ${BIG_BOARDS.includes(id) ? "lg:absolute lg:right-5 lg:bottom-3 lg:w-52" : ""}`}
      >
        <RoundControls
          endLabel="End this game"
          endQuestion="End this game? You'll go back to choosing who is playing."
          onEnd={() => setTable(id, { ...table, state: null })}
        />
      </div>
    </>
  );
}

function Winner({
  table: { seats, wins },
  winner,
  why,
  onAgain,
  onLeave,
}: {
  table: Table;
  winner: number | "draw";
  /** The last thing that happened, such as the market finishing. */
  why: string;
  onAgain: () => void;
  onLeave: () => void;
}) {
  const best = winner === "draw" ? undefined : seats[winner];
  const games = wins.reduce((sum, n) => sum + n, 0);
  useEffect(() => void navigator.vibrate?.(120), []);
  // Losing to a character is the only sad one.
  useSound(!best ? "right" : best.bot ? "lose" : "win");
  return (
    <Screen title={best ? forYou(`${best.name} wins!`) : "It's a draw"}>
      {best && <Confetti />}
      <div className="grid items-center gap-5 sm:grid-cols-[14rem_1fr] sm:gap-8">
        {best && (
          <Champion
            look={best.look}
            className="slide-pop mx-auto h-40 rounded-3xl bg-paper sm:h-80"
          />
        )}
        <div className="grid gap-4">
          <p className="text-lg wrap-anywhere">{why}</p>
          <ul aria-label="Games won" className="grid gap-2">
            {seats.map((seat, i) => (
              <li
                key={i}
                className="flex items-center gap-3 rounded-2xl bg-paper py-2 pr-4 pl-2 font-bold"
              >
                <Face
                  look={seat.look}
                  mood={i === winner ? "laugh" : winner === "draw" ? "flat" : "worried"}
                  className="size-11"
                />
                <span className="min-w-0 flex-1 truncate">{seat.name}</span>
                <span className="tabular-nums">{wins[i]} won</span>
              </li>
            ))}
          </ul>
          <Auntie
            moment={!best ? "draw" : best.bot ? "lost" : "won"}
            seed={games}
            name={best?.name}
          />
        </div>
      </div>
      <Actions>
        <Button onClick={onAgain}>Play again</Button>
        <Button variant="secondary" onClick={onLeave}>
          Change who is playing
        </Button>
      </Actions>
    </Screen>
  );
}
