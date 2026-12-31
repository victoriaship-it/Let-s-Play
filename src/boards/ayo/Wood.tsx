/*
 * The Ayo board and its seeds, drawn to look like the real thing: one piece of carved wood with
 * round holes, and grey seeds with a shine. Put one <WoodPaint> on the page for the colours.
 */
const SEEDS = ["#a9ad9b", "#8f9482", "#bfc1b1", "#9c9a86"];

export const WoodPaint = () => (
  <svg aria-hidden width="0" height="0" className="absolute">
    <WoodDefs />
  </svg>
);

export const WoodDefs = () => (
  <defs>
    <linearGradient id="ayo-wood" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#b5733f" />
      <stop offset=".5" stopColor="#9c5f32" />
      <stop offset="1" stopColor="#7f4a25" />
    </linearGradient>
    <filter id="ayo-grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency=".006 .16" numOctaves="4" seed="7" />
      <feColorMatrix values="0 0 0 0 .2  0 0 0 0 .1  0 0 0 0 .04  2.600 0 0 0 -1.050" />
      <feComposite in2="SourceGraphic" operator="in" />
    </filter>
    <radialGradient id="ayo-hole" cx=".5" cy=".72" r=".75">
      <stop offset="0" stopColor="#8a5430" />
      <stop offset=".45" stopColor="#5f361b" />
      <stop offset="1" stopColor="#2b1509" />
    </radialGradient>
    <linearGradient id="ayo-rim" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#4a2812" />
      <stop offset=".55" stopColor="#8a5430" />
      <stop offset="1" stopColor="#e0a66f" />
    </linearGradient>
    <radialGradient id="ayo-shine" cx=".34" cy=".28" r=".8">
      <stop offset="0" stopColor="#fff" stopOpacity=".85" />
      <stop offset=".25" stopColor="#fff" stopOpacity=".2" />
      <stop offset=".6" stopColor="#1d1a12" stopOpacity=".1" />
      <stop offset="1" stopColor="#1d1a12" stopOpacity=".65" />
    </radialGradient>
    {/* The carving along the edges. */}
    <pattern id="ayo-carving" width="16" height="10" patternUnits="userSpaceOnUse">
      <path d="M0 10 8 0l8 10Z" fill="#54300f" fillOpacity=".6" />
      <path d="M8 0l8 10" stroke="#e0a66f" strokeOpacity=".6" strokeWidth="1" />
    </pattern>
  </defs>
);

/** Where seeds lie in a round hole. They spread out from the middle, and later ones lie on top. */
const roundSpot = (i: number, count: number): [number, number] => {
  const angle = i * 2.4 + 0.6;
  const far = count === 1 ? 0 : Math.min(25, 10.5 * Math.sqrt(i + 0.35));
  return [50 + Math.cos(angle) * far, 52 + Math.sin(angle) * far];
};

function Seed({ x, y, kind }: { x: number; y: number; kind: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${kind * 47})`}>
      <ellipse cx="1.500" cy="3" rx="11" ry="10" fill="#1a0c04" fillOpacity=".5" />
      <ellipse rx="10.500" ry="9.500" fill={SEEDS[kind % SEEDS.length]} />
      <path
        d="M-8-3q8 5 16 0M-9 1.500q9 5 18 0"
        fill="none"
        stroke="#55584a"
        strokeOpacity=".35"
        strokeWidth=".8"
      />
      <ellipse rx="10.500" ry="9.500" fill="url(#ayo-shine)" transform={`rotate(${-kind * 47})`} />
    </g>
  );
}

/** A round hole, 100 wide and high. */
export function Hole({
  count,
  ring,
}: {
  count: number;
  /** A line round the hole, to point it out. */
  ring?: string;
}) {
  return (
    <>
      <circle cx="50" cy="50" r="46" fill="url(#ayo-rim)" />
      <circle cx="50" cy="50" r="41.500" fill="url(#ayo-hole)" />
      {Array.from({ length: count }, (_, i) => {
        const [x, y] = roundSpot(i, count);
        return <Seed key={i} x={x} y={y} kind={i * 3 + (i % 5)} />;
      })}
      {ring && <circle cx="50" cy="50" r="46.500" fill="none" stroke={ring} strokeWidth="5" />}
    </>
  );
}

/** The long hole where somebody keeps the seeds they have won. */
export function Store({ count, width, height }: { count: number; width: number; height: number }) {
  const wide = width > height;
  const [long, short] = wide ? [width, height] : [height, width];
  const inRow = Math.max(1, Math.floor((short - 24) / 19));
  const rows = Math.floor((long - 40) / 19);
  /** The pile grows from the middle, and starts again on top when the hole is full. */
  const spot = (i: number): [number, number] => {
    const row = Math.floor(i / inRow) % rows;
    const along = (row % 2 ? 1 : -1) * Math.ceil(row / 2) * 19 + ((i * 7) % 6) - 3;
    const across = ((i % inRow) - (inRow - 1) / 2) * 19 + ((i * 5) % 7) - 3;
    return wide
      ? [width / 2 + along, height / 2 + across]
      : [width / 2 + across, height / 2 + along];
  };
  return (
    <>
      <rect width={width} height={height} rx={Math.min(width, height) / 2} fill="url(#ayo-rim)" />
      <rect
        x="4"
        y="4"
        width={width - 8}
        height={height - 8}
        rx={Math.min(width, height) / 2 - 4}
        fill="url(#ayo-hole)"
      />
      {Array.from({ length: count }, (_, i) => {
        const [x, y] = spot(i);
        return <Seed key={i} x={x} y={y} kind={i * 3 + (i % 5)} />;
      })}
    </>
  );
}

/** The wood itself, stretched behind the holes. */
export const Plank = ({ carved = true }: { carved?: boolean }) => (
  <svg aria-hidden className="absolute inset-0 size-full">
    <rect width="100%" height="100%" fill="url(#ayo-wood)" />
    <rect width="100%" height="100%" filter="url(#ayo-grain)" />
    {carved && (
      <>
        <rect y="7" width="100%" height="10" fill="url(#ayo-carving)" />
        <g transform="translate(0 -28)">
          <svg y="100%" height="10" overflow="visible">
            <rect width="100%" height="10" fill="url(#ayo-carving)" />
          </svg>
        </g>
      </>
    )}
  </svg>
);
