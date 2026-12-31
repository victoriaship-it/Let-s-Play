import type { Card, Shape } from "./rules";

/** Every card is printed in one dark red on off-white paper, as the real packs are. */
const INK = "#8a1c2f";
const PAPER = "#fdfbf8";
const EDGE = "#d3c8c4";

/** Drawn round (0, 0), about 50 wide, with the lines that are cut into the shapes on real cards. */
export function ShapeMark({ shape, plain = false }: { shape: Shape; plain?: boolean }) {
  const cut = { fill: "none", stroke: PAPER, strokeWidth: 2.4 } as const;
  if (shape === "circle") {
    return (
      <>
        <circle r="25" fill={INK} />
        {!plain && (
          <>
            <circle r="18.500" {...cut} />
            <circle r="12.500" {...cut} strokeDasharray="4.200 3.650" strokeWidth="5" />
          </>
        )}
      </>
    );
  }
  if (shape === "triangle") {
    return (
      <>
        <path d="M0-26 28 22h-56Z" fill={INK} />
        {!plain && <path d="M0-14.500 18.500 16.500h-37Z M0 14 8.500 0h-17Z" {...cut} />}
      </>
    );
  }
  if (shape === "square") {
    return (
      <>
        <rect x="-23" y="-23" width="46" height="46" fill={INK} />
        {!plain && <path d="M-16.500-16.500h33v33h-33Z M-9-9H9V9H-9Z" {...cut} />}
      </>
    );
  }
  if (shape === "cross") {
    return (
      <>
        <path d="M-9-26H9V-9H26V9H9V26H-9V9H-26V-9H-9Z" fill={INK} />
        {!plain && (
          <path
            d="M-5-20.500H5 M-5-14.500H5 M-5 14.500H5 M-5 20.500H5 M-20.500-5V5 M-14.500-5V5 M14.500-5V5 M20.500-5V5 M-5-5H5V5H-5Z"
            {...cut}
          />
        )}
      </>
    );
  }
  const star = "M0-29 8.500-10 29-8 13.500 6 18 26 0 15.500-18 26-13.500 6-29-8-8.500-10Z";
  return (
    <>
      <path d={star} fill={INK} />
      {!plain && (
        <>
          <path d={star} transform="scale(.6)" {...cut} strokeWidth="4" />
          <circle r="3.500" fill={PAPER} />
        </>
      )}
    </>
  );
}

const Corner = ({ card: { shape, number } }: { card: Card }) => (
  <>
    <text x="17" y="29" fontSize="25" textAnchor="middle" fill={INK} className="font-display">
      {number}
    </text>
    {shape && (
      <g transform="translate(17 42) scale(.3)">
        <ShapeMark shape={shape} plain />
      </g>
    )}
  </>
);

const Paper = ({ fill }: { fill: string }) => (
  <rect
    x=".75"
    y=".75"
    width="98.500"
    height="138.500"
    rx="9"
    fill={fill}
    stroke={EDGE}
    strokeWidth="1.500"
  />
);

export function CardFace({ card, className = "" }: { card: Card; className?: string }) {
  return (
    <svg viewBox="0 0 100 140" aria-hidden className={`block ${className}`}>
      <Paper fill={PAPER} />
      <Corner card={card} />
      <g transform="rotate(180 50 70)">
        <Corner card={card} />
      </g>
      <g transform="translate(50 71)">
        {card.shape ? (
          <g transform="scale(1.020)">
            <ShapeMark shape={card.shape} />
          </g>
        ) : (
          <>
            <circle r="35" fill={INK} />
            <circle r="30.500" fill="none" stroke={PAPER} strokeWidth="1.500" />
            <text textAnchor="middle" y="6" fontSize="17" fill={PAPER} className="font-display">
              I need
            </text>
          </>
        )}
      </g>
    </svg>
  );
}

export function CardBack({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 140" aria-hidden className={`block ${className}`}>
      <Paper fill={PAPER} />
      <svg x="6" y="6" width="88" height="128" viewBox="0 0 88 128">
        <rect width="88" height="128" rx="5" fill={INK} />
        <path
          d="M-4 20 24-8M-4 48 52-8M-4 76 80-8M-4 104 108-8M-4 132 108 20M24 132 108 48M52 132 108 76M80 132 108 104M92 20 64-8M92 48 36-8M92 76 8-8M92 104-20-8M92 132-20 20M64 132-20 48M36 132-20 76M8 132-20 104"
          stroke="#c9707f"
          strokeWidth="1.600"
        />
        <ellipse cx="44" cy="64" rx="31" ry="21" fill={PAPER} />
        <text textAnchor="middle" x="44" y="61" fontSize="15" fill={INK} className="font-display">
          Last
          <tspan x="44" dy="15">
            Card
          </tspan>
        </text>
      </svg>
    </svg>
  );
}
