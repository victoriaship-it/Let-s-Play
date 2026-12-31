import type { Card, Shape } from "./rules";

export const SHAPE_COLOURS: Record<Shape, string> = {
  circle: "#ef7a54",
  triangle: "#38b3b1",
  cross: "#2c2a4a",
  square: "#f0b430",
  star: "#6a4fcf",
};

/** Drawn round (0, 0), about 50 wide. */
export function ShapeMark({ shape }: { shape: Shape }) {
  const fill = SHAPE_COLOURS[shape];
  if (shape === "circle") return <circle r="25" fill={fill} />;
  if (shape === "triangle") return <path d="M0-26 28 22h-56Z" fill={fill} />;
  if (shape === "square") return <rect x="-23" y="-23" width="46" height="46" fill={fill} />;
  if (shape === "cross") {
    return <path d="M-9-26H9V-9H26V9H9V26H-9V9H-26V-9H-9Z" fill={fill} />;
  }
  return (
    <path
      d="M0-29 8.500-10 29-8 13.500 6 18 26 0 15.500-18 26-13.500 6-29-8-8.500-10Z"
      fill={fill}
    />
  );
}

export function CardFace({ card, className = "" }: { card: Card; className?: string }) {
  const { shape, number } = card;
  return (
    <svg viewBox="0 0 100 140" aria-hidden className={`block ${className}`}>
      <rect
        x="2"
        y="2"
        width="96"
        height="136"
        rx="13"
        fill={shape ? "#fff" : "#6a4fcf"}
        stroke="#2c2a4a"
        strokeWidth="3.500"
      />
      <text x="12" y="34" fontSize="29" fill={shape ? "#2c2a4a" : "#fff"} className="font-display">
        {number}
      </text>
      <text
        x="12"
        y="34"
        fontSize="29"
        fill={shape ? "#2c2a4a" : "#fff"}
        className="font-display"
        transform="rotate(180 50 70)"
      >
        {number}
      </text>
      <g transform="translate(50 72)">
        {shape ? (
          <ShapeMark shape={shape} />
        ) : (
          <text textAnchor="middle" y="9" fontSize="26" fill="#fff" className="font-display">
            I need
          </text>
        )}
      </g>
    </svg>
  );
}

export function CardBack({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 140" aria-hidden className={`block ${className}`}>
      <rect
        x="2"
        y="2"
        width="96"
        height="136"
        rx="13"
        fill="#2c2a4a"
        stroke="#2c2a4a"
        strokeWidth="3.500"
      />
      <rect x="11" y="11" width="78" height="118" rx="7" fill="#907ad6" />
      <path d="M36 48v44l36-22Z" fill="#dabfff" />
    </svg>
  );
}
