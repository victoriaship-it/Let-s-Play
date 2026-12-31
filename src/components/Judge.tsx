"use client";

import type { ReactNode } from "react";
import { useNight } from "@/core/session/store";
import { useSound } from "@/core/sound";
import { Person } from "./art/Person";

const CURLS = [
  [44, 62],
  [36, 88],
  [34, 114],
  [38, 140],
  [156, 62],
  [164, 88],
  [166, 114],
  [162, 140],
] as const;

/** The judge bangs the table and reads what the room decided. */
export function Judge({
  playerIds,
  children,
}: {
  playerIds: readonly string[];
  children: ReactNode;
}) {
  useSound("gavel");
  // Nobody is judged by their own face.
  const old = useNight((s) =>
    s.players.some((p) => playerIds.includes(p.id) && p.look?.face === "kunle"),
  );
  return (
    <div className="flex items-end gap-3 sm:gap-5">
      <svg
        viewBox="-6 -8 330 226"
        aria-hidden
        className="w-40 shrink-0 rounded-3xl bg-lilac sm:w-64"
      >
        <Person
          who={old ? "ngozi" : "kunle"}
          outfit="plum"
          mood="shout"
          look={[4, 0]}
          left={[14, 226, 84, 214]}
          right={[206, 214, 234, 158]}
        />
        {/* The wig */}
        <path
          d="M46 78Q42 14 100 12t54 66q-14-30-54-30T46 78Z"
          fill="#fbfaf7"
          stroke="#d9d3e6"
          strokeWidth="3"
        />
        <path d="M62 34q38-22 76 0M56 50q44-24 88 0" fill="none" stroke="#d9d3e6" strokeWidth="4" />
        {CURLS.map(([x, y]) => (
          <g key={`${x}${y}`}>
            <ellipse
              cx={x}
              cy={y}
              rx="14"
              ry="13"
              fill="#fbfaf7"
              stroke="#d9d3e6"
              strokeWidth="3"
            />
            <circle cx={x} cy={y} r="4" fill="#d9d3e6" />
          </g>
        ))}
        <path d="M92 164h7v34H86ZM101 164h7l6 34h-13Z" fill="#fff" />
        <path d="M-6 196h330v24H-6Z" fill="#6b3f22" />
        <path d="M256 186h56v12h-56Z" fill="#4a2a17" />
        <g transform="translate(234 158)">
          <g className="gavel">
            <path d="M-8 0h56" stroke="#8d5a34" strokeWidth="9" strokeLinecap="round" />
            <rect x="36" y="-23" width="26" height="46" rx="6" fill="#6b3f22" />
            <path d="M36-13h26M36 13h26" stroke="#ffcb52" strokeWidth="4" />
          </g>
        </g>
      </svg>
      <p className="min-w-0 rounded-3xl rounded-bl-none bg-accent px-4 py-3 text-lg leading-snug font-bold wrap-anywhere sm:px-6 sm:py-5 sm:text-xl">
        {children}
      </p>
    </div>
  );
}
