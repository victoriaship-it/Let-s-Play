import type { ComponentProps, ReactNode } from "react";
import { Person } from "@/components/art/Person";

/*
 * Everything the how-to-play videos are drawn with. A picture is 640 x 460. People stand along the
 * bottom with their heads near y 270, so words and props go above y 210. Text is never smaller than
 * 24, which is still easy to read on a phone. The movement is in globals.css under "How-to-play".
 */
export type Scene = {
  /** The caption. It is also read out loud, and decides how long the scene lasts. */
  say: string;
  picture: ReactNode;
};
export type Film = readonly Scene[];

/** Long enough to read the caption without hurrying. */
export const secondsFor = (say: string) => Math.max(5, 1.8 + say.split(/\s+/).length * 0.42);

export const INK = "#2c2a4a";
export const PLUM = "#6a4fcf";
export const LILAC = "#b79cf5";
export const PALE = "#dabfff";
export const PAPER = "#f0e9ff";
export const CORAL = "#ff9470";
export const AQUA = "#58cdcb";
export const SUN = "#ffcb52";

type How = "pop" | "rise" | "drop" | "left" | "right" | "fade";
type Spot = { x: number; y: number };

/** Moments are timed for the usual reading speed, and stretch to fit the voice. */
const later = (seconds: number) => `calc(${seconds}s * var(--pace, 1))`;

/** Appears after `at` seconds, and leaves again after `until` seconds. */
export function At({
  at,
  until,
  how = "pop",
  children,
}: {
  at: number;
  until?: number;
  how?: How;
  children: ReactNode;
}) {
  const shown = (
    <g className={`film-${how}`} style={{ animationDelay: later(at) }}>
      {children}
    </g>
  );
  return until === undefined ? (
    shown
  ) : (
    <g className="film-out" style={{ animationDelay: later(until) }}>
      {shown}
    </g>
  );
}

/** Moves up and down for as long as the scene lasts, like somebody laughing or shouting. */
export const Lively = ({ children, delay = 0 }: { children: ReactNode; delay?: number }) => (
  <g className="film-lively" style={{ animationDelay: `${delay}s` }}>
    {children}
  </g>
);

/** Goes back and forth between two poses, like a flip book. */
export const Poses = ({ one, two }: { one: ReactNode; two: ReactNode }) => (
  <>
    <g className="film-pose-one">{one}</g>
    <g className="film-pose-two">{two}</g>
  </>
);

export function Room({
  wall,
  floor = PLUM,
  children,
}: {
  wall: string;
  floor?: string;
  children?: ReactNode;
}) {
  return (
    <>
      <path d="M0 0h640v460H0Z" fill={wall} />
      <path d="M0 392h640v68H0Z" fill={floor} />
      {children}
    </>
  );
}

/** Somebody from the cast, from the waist up. `x` is the middle of the person. */
export function Bust({
  x,
  size = 0.8,
  low = 0,
  ...person
}: { x: number; size?: number; low?: number } & ComponentProps<typeof Person>) {
  return (
    <g transform={`translate(${x - 100 * size} ${462 + low - 285 * size}) scale(${size})`}>
      <g className="film-breathe" style={{ animationDelay: `${-x / 150}s` }}>
        <Person {...person} />
      </g>
    </g>
  );
}

/** Arm positions that come up again and again. */
export const RAISED = [206, 130, 186, 40] as const;
export const RAISED_LEFT = [-6, 130, 14, 40] as const;
export const POINT_RIGHT = [196, 196, 252, 172] as const;
export const POINT_LEFT = [4, 196, -52, 172] as const;
export const FOLDED_LEFT = [14, 236, 92, 236] as const;
export const FOLDED_RIGHT = [186, 236, 108, 240] as const;

export function Words({
  x,
  y,
  lines,
  size = 28,
  fill = INK,
}: Spot & { lines: readonly string[]; size?: number; fill?: string }) {
  const top = y - ((lines.length - 1) * size * 1.18) / 2 + size * 0.34;
  return (
    <text x={x} textAnchor="middle" fontSize={size} fill={fill} className="font-display">
      {lines.map((text, index) => (
        <tspan key={index} x={x} y={top + index * size * 1.18}>
          {text}
        </tspan>
      ))}
    </text>
  );
}

const widthOf = (lines: readonly string[], size: number) =>
  Math.max(...lines.map((text) => text.length)) * size * 0.56 + size * 1.5;

/** A white card that fits its words. With `to`, it is a speech bubble pointing at that spot. */
export function Card({
  x,
  y,
  lines,
  size = 28,
  fill = "#fff",
  ink = INK,
  to,
}: Spot & {
  lines: readonly string[];
  size?: number;
  fill?: string;
  ink?: string;
  to?: readonly [number, number];
}) {
  const w = widthOf(lines, size);
  const h = lines.length * size * 1.18 + size * 0.9;
  return (
    <g>
      {to && <path d={`M${x - 14} ${y}L${to[0]} ${to[1]}L${x + 14} ${y}Z`} fill={fill} />}
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx="20" fill={fill} />
      <Words x={x} y={y} lines={lines} size={size} fill={ink} />
    </g>
  );
}

/** A phone with its middle at x, y. What is on its screen is drawn around 0, 0. */
export function Phone({
  x,
  y,
  size = 1,
  tilt = 0,
  children,
}: Spot & { size?: number; tilt?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${size})`}>
      <rect x="-82" y="-104" width="164" height="208" rx="22" fill={INK} />
      <rect x="-72" y="-92" width="144" height="184" rx="12" fill={PAPER} />
      {children}
    </g>
  );
}

/** A dark button, as in the games. */
export function Tap({
  x,
  y,
  label,
  size = 24,
  light = false,
}: Spot & { label: string; size?: number; light?: boolean }) {
  const w = widthOf([label], size);
  const h = size * 1.9;
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={h / 2}
        fill={light ? "#fff" : INK}
        stroke={light ? "#907ad6" : INK}
        strokeWidth="3"
      />
      <Words x={x} y={y} lines={[label]} size={size} fill={light ? INK : "#fff"} />
    </g>
  );
}

/** A finger pressing down. The tip is at x, y. */
export const Finger = ({ x, y, skin = "#8d5238" }: Spot & { skin?: string }) => (
  <g className="film-press">
    <path
      d={`M${x} ${y + 14}L${x + 30} ${y + 74}`}
      stroke={skin}
      strokeWidth="26"
      strokeLinecap="round"
    />
    <path d={`M${x - 5} ${y + 7}l9-4`} stroke="#f3c9b4" strokeWidth="9" strokeLinecap="round" />
  </g>
);

/** A television or laptop screen. What it shows is drawn from its top left corner. */
export function Tv({
  x,
  y,
  w,
  h,
  children,
}: Spot & { w: number; h: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${w / 2 - 20} ${h}h40v26h40v12h-120v-12h40Z`} fill={INK} />
      <rect x="-12" y="-12" width={w + 24} height={h + 24} rx="18" fill={INK} />
      <rect width={w} height={h} rx="8" fill="#fff" />
      {children}
    </g>
  );
}

/** A clock whose ring runs out while the scene plays. */
export function Clock({
  x,
  y,
  time,
  seconds = 7,
  size = 1,
}: Spot & { time: string; seconds?: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <circle r="62" fill="#fff" />
      <circle r="50" fill="none" stroke={PALE} strokeWidth="12" />
      <circle
        r="50"
        fill="none"
        stroke={PLUM}
        strokeWidth="12"
        pathLength="100"
        strokeDasharray="100 100"
        transform="rotate(-90)"
        className="film-drain"
        style={{ animationDuration: later(seconds) }}
      />
      <Words x={0} y={0} lines={[time]} size={30} />
    </g>
  );
}

export const Points = ({ x, y, n }: Spot & { n: number }) => (
  <g>
    <circle cx={x} cy={y} r="36" fill={INK} />
    <Words x={x} y={y} lines={[`+${n}`]} size={34} fill="#fff" />
  </g>
);

export const Yes = ({ x, y }: Spot) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="22" fill={AQUA} stroke="#fff" strokeWidth="5" />
    <path
      d="M-10 0l7 8 13-15"
      fill="none"
      stroke={INK}
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>
);
export const No = ({ x, y }: Spot) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="22" fill={CORAL} stroke="#fff" strokeWidth="5" />
    <path d="M-8-8 8 8M8-8-8 8" fill="none" stroke={INK} strokeWidth="6" strokeLinecap="round" />
  </g>
);
