import type { ReactNode } from "react";
import type { GameId } from "@/core/types";

export type ClothName = GameId | "house";

/** One motif per game, drawn in a 40 by 40 square. */
const MOTIFS: Record<ClothName, ReactNode> = {
  // Diamonds inside diamonds.
  house: (
    <>
      <path d="M20 2 38 20 20 38 2 20Z" className="fill-accent" />
      <path d="M20 12 28 20 20 28 12 20Z" className="fill-ink" />
    </>
  ),
  // Eyes that all look the same way.
  impostor: (
    <>
      <path d="M2 20Q20 2 38 20 20 38 2 20Z" className="fill-surface" />
      <circle cx="26" cy="20" r="6" className="fill-ink" />
    </>
  ),
  // A chart that proves nothing.
  "powerpoint-party": (
    <>
      <path
        d="M4 36V24h8v12ZM16 36V14h8v22ZM28 36V4h8v32Z"
        className="fill-accent"
      />
    </>
  ),
  // Two sides, face to face.
  "debate-arena": (
    <>
      <path d="M2 4 19 20 2 36Z" className="fill-accent" />
      <path d="M38 4 21 20 38 36Z" className="fill-surface" />
    </>
  ),
  // A body in motion.
  charades: (
    <path
      d="M2 30Q11 2 20 20T38 10"
      className="fill-none stroke-accent"
      strokeWidth="7"
      strokeLinecap="round"
    />
  ),
};

/** A woven strip in the style of aso oke: narrow bands sewn side by side. Decoration only. */
export function Cloth({
  name,
  className = "",
}: {
  name: ClothName;
  className?: string;
}) {
  const id = `cloth-${name}`;
  return (
    <svg aria-hidden data-game={name} className={`block w-full ${className}`}>
      <defs>
        <pattern id={id} width="96" height="48" patternUnits="userSpaceOnUse">
          <rect width="96" height="48" className="fill-ink" />
          <rect x="4" width="48" height="48" className="fill-thread" />
          <g transform="translate(8 4)">{MOTIFS[name]}</g>
          <rect x="58" width="6" height="48" className="fill-surface" />
          <path
            d="M70 4h20M70 12h20M70 20h20M70 28h20M70 36h20M70 44h20"
            strokeWidth="4"
            className="stroke-paper"
          />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
      {name === "impostor" && (
        // One eye looks the other way.
        <g transform="translate(200 4)">
          <path d="M2 20Q20 2 38 20 20 38 2 20Z" className="fill-accent" />
          <circle cx="14" cy="20" r="6" className="fill-ink" />
        </g>
      )}
    </svg>
  );
}
