type At = { x: number; y: number };

/** One slipper, held up like a prize. */
export function Slipper({ x, y }: At) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-62)`}>
      <path
        d="M-52-14q22-16 52-8 40-8 54 8 8 16-12 24-30 8-52-2-32 6-42-6-6-8 0-16Z"
        fill="#6a4fcf"
      />
      <path
        d="M36-10Q14-30-8-20M36-10Q20 12-4 10"
        fill="none"
        stroke="#ff9470"
        strokeWidth="9"
        strokeLinecap="round"
      />
    </g>
  );
}

export function Microphone({ x, y }: At) {
  return (
    <g transform={`translate(${x} ${y}) rotate(-18)`}>
      <path d="M-7 0H7L4 48H-4Z" fill="#2c2a4a" />
      <circle cy="-8" r="16" fill="#4f518c" />
      <path d="M-15-4H15" stroke="#dabfff" strokeWidth="4" />
    </g>
  );
}

/** The yellow bus, in a 220 x 150 box, facing right. */
export function Danfo() {
  return (
    <g>
      <path d="M4 34q0-22 22-22h150q14 0 22 18l18 44v50H4Z" fill="#ffcb52" />
      <path d="M4 80h212v8H4ZM4 94h212v8H4Z" fill="#2c2a4a" />
      <path d="M18 28h38v38H18ZM64 28h38v38H64ZM110 28h38v38h-38ZM158 28h18l16 38h-34Z" fill="#fff" />
      <circle cx="54" cy="124" r="22" fill="#2c2a4a" />
      <circle cx="54" cy="124" r="8" fill="#fff" />
      <circle cx="168" cy="124" r="22" fill="#2c2a4a" />
      <circle cx="168" cy="124" r="8" fill="#fff" />
    </g>
  );
}
