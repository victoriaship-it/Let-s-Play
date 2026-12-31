"use client";

import { useEffect, useRef, useState } from "react";
import { BOARD_FIELD, BOARDS } from "@/components/art/boards";
import { Champion } from "@/components/art/Champion";
import { Auntie } from "@/components/Auntie";
import { Button } from "@/components/Button";
import { Face } from "@/components/PlayerFace";
import { RoundControls } from "@/components/RoundControls";
import { Actions, Screen, StageContext } from "@/components/Screen";
import { StageFrame } from "@/components/Stage";
import { useNight, useNightReady } from "@/core/session/store";
import type { BoardId, Table } from "@/core/types";
import { forYou, type Turned } from "./board";
import { BOARD_MODULES } from "./registry";
import { Setup } from "./Setup";
import { useAfter } from "./useAfter";

/** One board or card game: who is at the table, the game itself, and who won. */
export function BoardGame({ id }: { id: BoardId }) {
  const { definition } = BOARD_MODULES[id];
  const ready = useNightReady();
  const list = (
    <ol className="grid list-decimal gap-2 pl-5">
      {definition.rules.map((rule) => (
        <li key={rule}>{rule}</li>
      ))}
    </ol>
  );
  return (
    <StageFrame
      id={id}
      name={definition.name}
      field={BOARD_FIELD[id]}
      art={BOARDS[id]}
      viewBox="-30 6 260 196"
      list={list}
      help={<Rules name={definition.name}>{list}</Rules>}
    >
      <StageContext value={{}}>{ready && <AtTable id={id} />}</StageContext>
    </StageFrame>
  );
}

function Rules({ name, children }: { name: string; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className="min-h-11 shrink-0 text-sm font-bold underline underline-offset-4"
        onClick={() => dialog.current?.showModal()}
      >
        How to play
      </button>
      <dialog
        ref={dialog}
        aria-label={`How to play ${name}`}
        onClick={(event) => event.target === dialog.current && dialog.current.close()}
        className="mx-auto mt-auto mb-0 max-h-[90dvh] w-full max-w-none overflow-y-auto rounded-t-3xl bg-surface text-ink backdrop:bg-[#17152b]/60 sm:my-auto sm:max-w-xl sm:rounded-3xl"
      >
        <div className="grid gap-5 p-6">
          <h2 className="text-2xl">How to play {name}</h2>
          {children}
          <Button onClick={() => dialog.current?.close()}>Okay</Button>
        </div>
      </dialog>
    </>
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
      <div className="mt-auto pt-2">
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
  onAgain,
  onLeave,
}: {
  table: Table;
  winner: number | "draw";
  onAgain: () => void;
  onLeave: () => void;
}) {
  const best = winner === "draw" ? undefined : seats[winner];
  const games = wins.reduce((sum, n) => sum + n, 0);
  useEffect(() => void navigator.vibrate?.(120), []);
  return (
    <Screen title={best ? forYou(`${best.name} wins!`) : "It's a draw"}>
      <div className="grid items-center gap-5 sm:grid-cols-[14rem_1fr] sm:gap-8">
        {best && (
          <Champion
            look={best.look}
            className="slide-pop mx-auto h-40 rounded-3xl bg-paper sm:h-80"
          />
        )}
        <div className="grid gap-4">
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
