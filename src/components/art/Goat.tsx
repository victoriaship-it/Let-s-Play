const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** The goat from the PowerPoint Party slides, facing us. Head only, in a 160 x 170 box. */
export function GoatHead({ tie = false }: { tie?: boolean }) {
  return (
    <g>
      <path d="M66 50Q62 18 34 4q-8 22 14 52ZM94 50Q98 18 126 4q8 22-14 52Z" fill="#8a7164" />
      <path
        d="M41 17l12-6M46 30l13-7M119 17l-12-6M114 30l-13-7"
        {...line}
        stroke="#6b5549"
        strokeWidth="4"
      />
      <path d="M54 60Q26 62 10 104q26 4 46-24ZM106 60q28 2 44 44-26 4-46-24Z" fill="#c99b78" />
      <path d="M50 78q0-36 30-36t30 36l-9 44q-5 22-21 22t-21-22Z" fill="#f7e6cf" />
      <path d="M80 42q30 0 30 36l-5 26Q88 92 90 66q0-16-10-24Z" fill="#c99b78" />
      <path d="M70 138q10 6 20 0l-3 26-7-6-5 10Z" fill="#c9b8a6" />
      <path d="M64 118q0-8 16-8t16 8-6 22-10 6-10-6-6-14Z" fill="#f3c9b4" />
      <path d="M72 119l5 4M88 119l-5 4" {...line} stroke="#2c2a4a" strokeWidth="4" />
      <path d="M80 126v6M70 134q10 8 20 0" {...line} stroke="#2c2a4a" strokeWidth="4" />
      <ellipse cx="65" cy="86" rx="9" ry="9" fill="#fff" />
      <ellipse cx="96" cy="86" rx="9" ry="9" fill="#fff" />
      <path d="M60 87h10M91 87h10" {...line} stroke="#2c2a4a" strokeWidth="6" />
      <path d="M71 44q9-10 18 0-2 14-9 16-7-2-9-16Z" fill="#8a7164" />
      {tie && <path d="M62 150l18 9 18-9v20l-18-9-18 9Z" fill="#ff9470" />}
    </g>
  );
}
