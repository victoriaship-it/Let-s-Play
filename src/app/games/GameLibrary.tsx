"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { create } from "zustand";
import { BOARD_FIELD, BOARDS } from "@/components/art/boards";
import { DRAWINGS, FIELD } from "@/components/art/GameArt";
import { BOARD_GAMES } from "@/boards/registry";
import { BOARD_IDS, type BoardId, type GameId } from "@/core/types";
import { getGame } from "@/games/registry";

type GroupId = "act" | "talk" | "board";
type Entry = {
  id: string;
  name: string;
  short: string;
  art: ReactNode;
  field: string;
  minutes: number;
  /** Board pictures are square, and are shown whole. */
  board?: boolean;
};

const entry = (id: GameId): Entry => {
  const { name, short, estimatedMinutes } = getGame(id)!.definition;
  return { id, name, short, art: DRAWINGS[id], field: FIELD[id], minutes: estimatedMinutes };
};

const boardEntry = (id: BoardId): Entry => {
  const { name, short, minutes } = BOARD_GAMES[id];
  return { id, name, short, art: BOARDS[id], field: BOARD_FIELD[id], minutes, board: true };
};

const GROUPS: { id: GroupId; name: string; tab: string; field: string; games: Entry[] }[] = [
  {
    id: "act",
    name: "Act and guess",
    tab: "Act",
    field: "bg-aqua",
    games: [entry("charades"), entry("say-it-like"), entry("impostor")],
  },
  {
    id: "talk",
    name: "Talk your way out",
    tab: "Talk",
    field: "bg-coral",
    games: [
      entry("powerpoint-party"),
      entry("make-it-make-sense"),
      entry("debate-arena"),
      entry("pitch-me"),
      entry("family-meeting"),
    ],
  },
  {
    id: "board",
    name: "Board and cards",
    tab: "Board",
    field: "bg-lilac",
    games: BOARD_IDS.map(boardEntry),
  },
];

const ICONS: Record<GroupId, ReactNode> = {
  act: (
    <path d="M12 7.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5ZM4 4l5 5.500h6L20 4M9.500 9.500V15L7 21.500M14.500 9.500V15l2.500 6.500" />
  ),
  talk: <path d="M4 5.500h16v10.500h-9L6.500 20v-4H4Z" />,
  board: (
    <path d="M4 4h16v16H4ZM8.500 8.500h.01M15.500 8.500h.01M8.500 15.500h.01M15.500 15.500h.01M12 12h.01" />
  ),
};

/** The open group. Kept while the page is open, so coming back from a game shows its neighbours. */
const useOpenGroup = create<GroupId>(() => "act");

export function GameLibrary() {
  const open = useOpenGroup();
  const group = GROUPS.find((g) => g.id === open)!;
  const show = (id: GroupId) => {
    useOpenGroup.setState(id, true);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <main className="flex min-h-[calc(100dvh-3.5rem)] min-w-0 flex-col sm:min-h-0">
      <div className="gutter pt-5 sm:pt-10">
        <h1 className="text-[clamp(2rem,3.4vw,3rem)] leading-[1.1]">Pick a game</h1>
      </div>

      {/* On a phone the groups are under the thumb. On a laptop they are above the games. */}
      <div className="order-last mt-auto max-sm:sticky max-sm:bottom-0 max-sm:z-10 max-sm:bg-surface sm:order-none sm:gutter sm:mt-6">
        <div
          role="group"
          aria-label="Kinds of games"
          className="grid grid-cols-3 gap-1 px-2 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:flex sm:w-fit sm:rounded-full sm:bg-surface sm:p-1.5"
        >
          {GROUPS.map(({ id, name, tab, field }) => (
            <button
              key={id}
              type="button"
              aria-label={name}
              aria-pressed={id === open}
              onClick={() => show(id)}
              className={`grid min-h-15 content-center justify-items-center gap-1 rounded-2xl text-sm leading-none font-bold sm:min-h-12 sm:rounded-full sm:px-5 sm:text-lg sm:whitespace-nowrap lg:px-7 sm:aria-pressed:bg-primary sm:aria-pressed:text-white ${id === open ? field : "hover:bg-paper"}`}
            >
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className="size-6 sm:hidden"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {ICONS[id]}
              </svg>
              <span className="sm:hidden">{tab}</span>
              <span className="max-sm:hidden">{name}</span>
            </button>
          ))}
        </div>
      </div>

      <section aria-labelledby="group" className="gutter pt-4 pb-5 sm:pt-7 sm:pb-12">
        <div className={`rounded-3xl p-3 sm:bg-transparent! sm:p-0 ${group.field}`}>
          <h2 id="group" className="px-1.5 pt-1 pb-3 text-xl sm:sr-only">
            {group.name}
          </h2>
          <ul
            className={`grid gap-2.5 sm:grid-cols-2 sm:gap-5 ${group.games.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}
          >
            {group.games.map((game) => (
              <GameCard key={game.id} game={game} panel={group.field} />
            ))}
          </ul>
        </div>
      </section>
    </main>
  );
}

/** A short row on a phone, and a big picture card on a laptop. */
function GameCard({ game, panel }: { game: Entry; panel: string }) {
  const { id, name, short, art, field, minutes, board } = game;
  return (
    <li className="relative flex rounded-2xl bg-surface p-2 sm:flex-col sm:overflow-hidden sm:rounded-3xl sm:p-0">
      <span
        aria-hidden
        className={`relative w-22 shrink-0 overflow-hidden rounded-xl sm:h-56 sm:w-full sm:rounded-none ${field} ${field === panel ? "max-sm:bg-accent" : ""}`}
      >
        <svg
          viewBox={board ? "-10 0 220 220" : "-20 -26 240 246"}
          preserveAspectRatio={board ? "xMidYMid meet" : "xMidYMax slice"}
          className="absolute inset-0 size-full overflow-visible sm:mx-auto sm:aspect-square sm:w-auto"
        >
          {art}
        </svg>
      </span>
      <div className="flex min-h-22 min-w-0 flex-1 items-center gap-2.5 py-1 pr-1.5 pl-3.5 sm:gap-3 sm:p-5">
        <div className="min-w-0 flex-1 sm:self-start">
          <h3 className="text-lg leading-tight sm:text-xl">{name}</h3>
          <p className="mt-0.5 text-[.95rem] leading-snug sm:mt-1 sm:text-base">{short}</p>
          <p className="mt-1 text-sm">{minutes} min</p>
        </div>
        {/* The link covers the whole card, so a tap anywhere starts the game. */}
        <Link
          href={`/games/${id}/play`}
          aria-label={`Play ${name}`}
          className="grid size-11 shrink-0 place-items-center rounded-full bg-primary text-white after:absolute after:inset-0 after:rounded-2xl hover:bg-[#4f518c] sm:size-12 sm:after:rounded-3xl"
        >
          <svg viewBox="0 0 20 20" aria-hidden className="size-5" fill="currentColor">
            <path d="M6 3.500v13l11-6.500Z" />
          </svg>
        </Link>
      </div>
    </li>
  );
}
