import type { ReactNode } from "react";
import type { BoardId } from "@/core/types";

const ln = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** The colour behind each board game. */
export const BOARD_FIELD: Record<BoardId, string> = {
  ludo: "bg-lilac",
  "snakes-and-ladders": "bg-aqua",
  ayo: "bg-coral",
  "last-card": "bg-accent",
};

/** Pictures for the board and card games. */
export const BOARDS = {
  ludo: (
    <g transform="translate(20 30)">
      <rect width="160" height="160" rx="16" fill="#fff" />
      {[
        ["#ff9470", 8, 8],
        ["#58cdcb", 96, 8],
        ["#ffcb52", 8, 96],
        ["#6a4fcf", 96, 96],
      ].map(([c, x, y]) => (
        <g key={String(c)} transform={`translate(${x} ${y})`}>
          <rect width="56" height="56" rx="10" fill={String(c)} />
          {[
            [18, 18],
            [38, 18],
            [18, 38],
            [38, 38],
          ].map(([a, b]) => (
            <circle key={`${a}${b}`} cx={a} cy={b} r="7" fill="#fff" />
          ))}
        </g>
      ))}
      <path d="M80 68l12 12-12 12-12-12Z" fill="#2c2a4a" />
      <path
        d="M80 12v40M80 108v40M12 80h40M108 80h40"
        {...ln}
        stroke="#d9d3e6"
        strokeWidth="12"
        strokeDasharray="1 17"
      />
    </g>
  ),
  "snakes-and-ladders": (
    <g transform="translate(20 30)">
      <rect width="160" height="160" rx="16" fill="#fff" />
      {Array.from({ length: 16 }, (_, i) =>
        (i + Math.floor(i / 4)) % 2 ? (
          <rect
            key={i}
            x={8 + (i % 4) * 36}
            y={8 + Math.floor(i / 4) * 36}
            width="36"
            height="36"
            fill="#dabfff"
          />
        ) : null,
      )}
      <path
        d="M30 138 62 26M52 144 84 32M35 120l22 6M42 96l22 6M49 72l22 6M56 48l22 6"
        {...ln}
        stroke="#6b3f22"
        strokeWidth="7"
      />
      <path d="M130 24q-34 18-10 44t-6 44q-14 14-6 30" {...ln} stroke="#38b3b1" strokeWidth="15" />
      <circle cx="132" cy="24" r="13" fill="#38b3b1" />
      <circle cx="128" cy="20" r="3" fill="#2c2a4a" />
      <circle cx="137" cy="20" r="3" fill="#2c2a4a" />
      <path d="M134 36l3 10" {...ln} stroke="#ef7a54" strokeWidth="4" />
    </g>
  ),
  ayo: (
    <g transform="translate(-6 62)">
      <rect width="212" height="100" rx="44" fill="#6b3f22" />
      <rect y="0" width="212" height="88" rx="42" fill="#8d5a34" />
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} transform={`translate(${31 + (i % 6) * 30} ${i < 6 ? 26 : 62})`}>
          <circle r="14" fill="#c08a58" />
          <circle r="13" cy="-.8" fill="#4a2a17" />
          {[
            [-4, -3],
            [4, -4],
            [0, 4],
            [6, 3],
          ]
            .slice(0, 1 + ((i * 5) % 4))
            .map(([a, b]) => (
              <g key={`${a}${b}`} transform={`translate(${a} ${b})`}>
                <circle r="4.300" fill="#a9ad9b" />
                <circle cx="-1.200" cy="-1.400" r="1.400" fill="#fff" />
              </g>
            ))}
        </g>
      ))}
    </g>
  ),
  "last-card": (
    <g transform="translate(100 118)" stroke="#2c2a4a" strokeWidth="3">
      <g transform="translate(-38 8) rotate(-22)">
        <rect x="-34" y="-62" width="68" height="104" rx="10" fill="#fff" />
        <circle cy="-10" r="18" fill="#8a1c2f" stroke="none" />
      </g>
      <g transform="translate(38 8) rotate(22)">
        <rect x="-34" y="-62" width="68" height="104" rx="10" fill="#fff" />
        <path d="M0-30 20 8h-40Z" fill="#8a1c2f" stroke="none" />
      </g>
      <rect x="-34" y="-66" width="68" height="104" rx="10" fill="#fff" />
      <path
        d="M0-38 8-20l20 2-15 13 5 20-18-11-18 11 5-20-15-13 20-2Z"
        fill="#8a1c2f"
        stroke="none"
      />
    </g>
  ),
} satisfies Record<BoardId, ReactNode>;
