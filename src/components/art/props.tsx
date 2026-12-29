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
