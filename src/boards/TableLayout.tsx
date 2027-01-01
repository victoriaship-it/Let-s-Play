import type { ReactNode } from "react";
import type { Mood } from "@/components/art/Person";
import { Face } from "@/components/PlayerFace";
import type { Seat } from "@/core/types";
import { forYou, withNames } from "./board";

/** The board, with everybody at the table above it on a phone and beside it on a laptop. */
export function TableLayout({
  seats,
  turn,
  over,
  note,
  detail,
  colour,
  moodOf,
  stacked = false,
  big = false,
  controls,
  children,
}: {
  seats: readonly Seat[];
  turn: number;
  over: boolean;
  /** What just happened. Before anything has, it says whose turn it is. */
  note: string;
  detail: (seat: number) => string;
  /** The colour of this seat's pieces. */
  colour?: (seat: number) => string;
  moodOf?: (seat: number) => Mood;
  /** For a wide board: everybody stays above it on a laptop too. */
  stacked?: boolean;
  /** For a square board: it nearly touches the edges on a phone and fills the height on a laptop. */
  big?: boolean;
  controls: ReactNode;
  children: ReactNode;
}) {
  return (
    <main
      className={`grid min-w-0 grid-cols-[minmax(0,1fr)] content-start lg:flex-1 ${big ? "gap-1.5 lg:gap-3" : "gap-3"} lg:gap-y-5 ${stacked ? "" : "lg:grid-cols-[minmax(0,1fr)_13rem] lg:grid-rows-[auto_1fr] lg:gap-x-7"}`}
    >
      <h1 className="sr-only">
        {over ? "The game is over" : forYou(`${seats[turn]!.name}'s turn`)}
      </h1>
      <ul
        aria-label="At the table"
        className={`grid gap-1.5 lg:gap-2 ${stacked ? "auto-cols-fr grid-flow-col lg:gap-4" : "max-lg:auto-cols-fr max-lg:grid-flow-col lg:col-start-2"}`}
      >
        {seats.map((seat, i) => {
          const playing = i === turn && !over;
          return (
            <li
              key={i}
              aria-current={playing || undefined}
              className={`flex min-w-0 items-center gap-2 rounded-2xl p-1.5 lg:gap-3 lg:p-2.5 ${playing ? "bg-primary text-white" : "bg-paper"} ${seats.length > 2 ? "max-lg:flex-col max-lg:gap-0.5 max-lg:text-center" : ""}`}
            >
              <Face
                look={seat.look}
                mood={moodOf?.(i) ?? "smile"}
                className={`lg:size-12 ${seats.length > 2 ? "size-8 sm:size-11" : "size-11"}`}
              />
              <span className="min-w-0 max-w-full flex-1">
                <span className="block truncate leading-tight font-bold">{seat.name}</span>
                <span
                  className={`flex items-center gap-1.5 text-sm leading-tight ${seats.length > 2 ? "max-lg:justify-center" : ""}`}
                >
                  {colour && (
                    <span
                      aria-hidden
                      className="size-3 shrink-0 rounded-full border-2 border-white"
                      style={{ background: colour(i) }}
                    />
                  )}
                  <span className="truncate">{detail(i)}</span>
                </span>
              </span>
            </li>
          );
        })}
      </ul>
      <div
        className={`min-w-0 ${stacked ? "" : "lg:col-start-1 lg:row-span-2 lg:row-start-1"} ${big ? "max-sm:-mx-3" : ""}`}
      >
        {children}
      </div>
      <div
        className={`grid content-start ${big ? "gap-1.5 sm:gap-3" : "gap-3"} lg:gap-4 ${stacked ? "" : "lg:col-start-2"} ${big ? "lg:pb-12" : ""}`}
      >
        <p role="status" className="min-h-[2lh] leading-tight font-bold sm:leading-snug lg:text-lg">
          {note ? withNames(note, seats) : `${seats[turn]!.name} to start.`}
        </p>
        {controls}
      </div>
    </main>
  );
}
