"use client";

import type { ReactNode } from "react";
import type { GameId } from "@/core/types";
import { BackToGames } from "./BackToGames";
import { GameDevice } from "./GameDevice";
import { DRAWINGS, FIELD } from "./art/GameArt";
import { StageContext } from "./Screen";

/**
 * Where a game is played. The game's own colour, character and rules sit beside a white panel. On a
 * phone they shrink to a strip, and the rules open with a tap.
 */
export function Stage({
  game,
  name,
  rules,
  children,
}: {
  game: GameId;
  name: string;
  rules: readonly string[];
  children: ReactNode;
}) {
  const list = (
    <ol className="grid list-decimal gap-2 pl-5">
      {rules.map((rule) => (
        <li key={rule}>{rule}</li>
      ))}
    </ol>
  );
  return (
    <div
      data-game={game}
      className="flex flex-1 flex-col lg:mx-auto lg:grid lg:w-full lg:max-w-[2100px] lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-6 lg:px-20 lg:pt-4 lg:pb-8 xl:px-[150px]"
    >
      <GameDevice />
      <div className={`${FIELD[game]} flex items-start gap-3 px-4 py-1 sm:px-10 lg:hidden`}>
        <BackToGames />
        <details className="min-w-0 flex-1">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 [&::-webkit-details-marker]:hidden">
            <span className="font-display text-lg">{name}</span>
            <span className="text-sm font-bold underline underline-offset-4">How to play</span>
          </summary>
          <div className="pt-1 pb-4">{list}</div>
        </details>
      </div>
      <aside
        aria-label="How to play"
        className={`${FIELD[game]} sticky top-[5.25rem] flex max-h-[46rem] min-h-[30rem] flex-col justify-between gap-6 self-start overflow-hidden rounded-3xl lg:h-[calc(100dvh-7.5rem)] max-lg:hidden`}
      >
        <div className="p-7 pb-0">
          <div className="mb-5">
            <BackToGames wide />
          </div>
          <p className="mb-4 font-display text-2xl leading-tight">{name}</p>
          {list}
        </div>
        <svg viewBox="-40 -52 280 262" aria-hidden className="block w-full shrink-0">
          {DRAWINGS[game]}
        </svg>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col gap-3 bg-surface px-4 pt-6 pb-4 sm:px-10 lg:min-h-[max(30rem,min(46rem,calc(100dvh-7.5rem)))] lg:self-start lg:rounded-3xl lg:p-10 lg:pb-6">
        <StageContext value={{}}>{children}</StageContext>
      </div>
    </div>
  );
}
