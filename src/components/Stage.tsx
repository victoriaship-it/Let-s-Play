"use client";

import type { ReactNode } from "react";
import type { GameId } from "@/core/types";
import { HowToPlay } from "@/howto/HowToPlay";
import { BackToGames } from "./BackToGames";
import { GameDevice } from "./GameDevice";
import { DRAWINGS, FIELD } from "./art/GameArt";
import { StageContext } from "./Screen";

/**
 * Where a game is played. The game's own colour, character and rules sit beside a white panel. On a
 * phone they shrink to a strip, and the rules open with the how-to-play video.
 */
export function Stage({
  game,
  name,
  description,
  rules,
  children,
}: {
  game: GameId;
  name: string;
  description: string;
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
  const film = { game, name, description, rules: list };
  return (
    <StageFrame
      id={game}
      name={name}
      field={FIELD[game]}
      art={DRAWINGS[game]}
      list={list}
      help={
        <HowToPlay
          {...film}
          className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-sm font-bold"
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
      {children}
    </StageFrame>
  );
}

/** The same frame for every game, whether it has a video or only written rules. */
export function StageFrame({
  id,
  name,
  field,
  art,
  viewBox = "-40 -52 280 262",
  list,
  help,
  wideHelp,
  children,
}: {
  id: string;
  name: string;
  /** The game's own colour. */
  field: string;
  art: ReactNode;
  viewBox?: string;
  /** The written rules. */
  list: ReactNode;
  /** Opens the rules on a phone, where the panel does not fit. */
  help: ReactNode;
  wideHelp?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      data-game={id}
      className="flex flex-1 flex-col lg:mx-auto lg:grid lg:w-full lg:max-w-[2100px] lg:grid-cols-[19rem_minmax(0,1fr)] lg:gap-6 lg:px-20 lg:pt-4 lg:pb-8 xl:px-[150px]"
    >
      <GameDevice />
      <div className={`${field} flex items-start gap-3 px-4 py-1 sm:px-10 lg:hidden`}>
        <BackToGames />
        <div className="flex min-h-11 min-w-0 flex-1 items-center justify-between gap-3">
          <span className="font-display text-lg leading-tight">{name}</span>
          {help}
        </div>
      </div>
      <aside
        aria-label="How to play"
        className={`${field} sticky top-[5.25rem] flex max-h-[46rem] min-h-[30rem] flex-col justify-between gap-6 self-start overflow-hidden rounded-3xl lg:h-[calc(100dvh-7.5rem)] max-lg:hidden`}
      >
        <div className="p-7 pb-0">
          <div className="mb-5">
            <BackToGames wide />
          </div>
          <p className="mb-4 font-display text-2xl leading-tight">{name}</p>
          {list}
          {wideHelp}
        </div>
        <svg viewBox={viewBox} aria-hidden className="block w-full shrink-0">
          {art}
        </svg>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col gap-3 bg-surface px-4 pt-6 pb-4 sm:px-10 lg:min-h-[max(30rem,min(46rem,calc(100dvh-7.5rem)))] lg:self-start lg:rounded-3xl lg:p-10 lg:pb-6">
        <StageContext value={{}}>{children}</StageContext>
      </div>
    </div>
  );
}
