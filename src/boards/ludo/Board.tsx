import type { Look } from "@/core/types";
import { Token } from "../Token";
import { isSafe, YARD } from "./rules";

type Spot = readonly [x: number, y: number];

/** The top left corner, going clockwise. The other corners are the same, turned round. */
export const COLOURS = ["#d8392f", "#2f9b57", "#f4b91f", "#2b68cf"];
const QUARTER: Spot[] = [
  [1, 6],
  [2, 6],
  [3, 6],
  [4, 6],
  [5, 6],
  [6, 5],
  [6, 4],
  [6, 3],
  [6, 2],
  [6, 1],
  [6, 0],
  [7, 0],
  [8, 0],
];
const turned = ([x, y]: Spot, times: number): Spot =>
  times === 0 ? [x, y] : turned([14 - y, x], times - 1);
const ROAD = Array.from({ length: 52 }, (_, i) => turned(QUARTER[i % 13]!, Math.floor(i / 13)));
const YARD_AT: Spot[] = [
  [0, 0],
  [9, 0],
  [9, 9],
  [0, 9],
];
const PARKING: Spot[] = [
  [0.75, 0.75],
  [3.25, 0.75],
  [0.75, 3.25],
  [3.25, 3.25],
];

export function spotOf(corner: number, steps: number, piece: number): Spot {
  if (steps === YARD) {
    const [x, y] = YARD_AT[corner]!;
    const [dx, dy] = PARKING[piece]!;
    return [x + 0.5 + dx, y + 0.5 + dy];
  }
  if (steps >= 51) return turned([steps - 50, 7], corner);
  return ROAD[(corner * 13 + steps) % 52]!;
}

const PAPER = "#fdfcfb";
/** The thin black lines of a printed board. */
const printed = { stroke: "#2b2530", strokeWidth: 0.04 } as const;

const STAR = "M0-.3.09-.1.3-.08.14.06.19.27 0 .16-.19.27-.14.06-.3-.08-.09-.1Z";

export function Board({
  seats,
  corners,
}: {
  seats: readonly { look: Look }[];
  corners: readonly number[];
}) {
  return (
    <>
      <defs>
        <radialGradient id="ludo-dip" cx=".5" cy=".6" r=".6">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset=".7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".45" />
        </radialGradient>
      </defs>
      <rect width="15" height="15" fill={PAPER} />
      {COLOURS.map((colour, corner) => {
        const [x, y] = YARD_AT[corner]!;
        const seat = seats[corners.indexOf(corner)];
        return (
          <g key={colour}>
            <rect x={x} y={y} width="6" height="6" fill={colour} {...printed} />
            <rect x={x + 0.7} y={y + 0.7} width="4.600" height="4.600" fill={PAPER} {...printed} />
            {PARKING.map(([dx, dy]) => (
              <g key={`${dx}${dy}`} transform={`translate(${x + 1 + dx} ${y + 1 + dy})`}>
                <circle r=".6" fill={colour} {...printed} />
                <circle r=".58" fill="url(#ludo-dip)" />
              </g>
            ))}
            {seat && <Token look={seat.look} x={x + 3} y={y + 3} size={1.9} />}
          </g>
        );
      })}
      {ROAD.map(([x, y], i) => {
        const start = i % 13 === 0;
        return (
          <g key={i}>
            <rect
              x={x}
              y={y}
              width="1"
              height="1"
              fill={start ? COLOURS[i / 13] : PAPER}
              {...printed}
            />
            {isSafe(i) && (
              <path
                d={STAR}
                transform={`translate(${x + 0.5} ${y + 0.5}) scale(1.200)`}
                fill={start ? PAPER : "#8f87a0"}
                {...printed}
              />
            )}
          </g>
        );
      })}
      {COLOURS.map((colour, corner) => (
        <g key={colour}>
          {[1, 2, 3, 4, 5].map((step) => {
            const [x, y] = turned([step, 7], corner);
            return <rect key={step} x={x} y={y} width="1" height="1" fill={colour} {...printed} />;
          })}
          <path
            d="M6 6v3l1.500-1.500Z"
            fill={colour}
            transform={`rotate(${corner * 90} 7.5 7.5)`}
            {...printed}
          />
        </g>
      ))}
    </>
  );
}
