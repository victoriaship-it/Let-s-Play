import type { ReactNode } from "react";
import type { GameId } from "@/core/types";

const DRAWINGS: Record<GameId, ReactNode> = {
  impostor: (
    <>
      <path d="M4 16Q16 4 28 16 16 28 4 16Z" />
      <circle cx="16" cy="16" r="4" className="fill-ink" />
    </>
  ),
  "powerpoint-party": <path d="M7 26V18M16 26V11M25 26V6" />,
  "debate-arena": <path d="M4 6h15v11h-8l-4 4v-4H4ZM23 13h5v11h-3v4l-4-4h-8v-3" />,
  charades: (
    <>
      <circle cx="16" cy="6" r="3" />
      <path d="M5 10l11 5 11-5M16 15v6l-6 8M16 21l6 8" />
    </>
  ),
};

/** Each game's small colour and drawing. Decoration: the name is always written next to it. */
export function GameIcon({ game, className = "size-14" }: { game: GameId; className?: string }) {
  return (
    <span
      aria-hidden
      data-tile={game}
      className={`grid shrink-0 place-items-center rounded-2xl bg-tile ${className}`}
    >
      <svg
        viewBox="0 0 32 32"
        className="w-3/5 fill-none stroke-ink"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {DRAWINGS[game]}
      </svg>
    </span>
  );
}
