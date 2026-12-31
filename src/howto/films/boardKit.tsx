import type { ReactNode } from "react";
import { DieFace } from "@/boards/Die";
import { WoodDefs } from "@/boards/ayo/Wood";
import { Token } from "@/boards/Token";
import type { Look } from "@/core/types";
import { At, Bust, Card, LILAC, PALE, POINT_LEFT, POINT_RIGHT, RAISED, Room } from "../kit";

/** The four people at the table. Their colours go well with their corners. */
export const TABLE: readonly Look[] = [
  { face: "tolu", outfit: "coral" },
  { face: "bayo", outfit: "sun" },
  { face: "chidinma", outfit: "aqua" },
  { face: "halima", outfit: "plum" },
];

export const Dice = ({
  x,
  y,
  face,
  size = 84,
}: {
  x: number;
  y: number;
  face: number;
  size?: number;
}) => (
  <svg x={x - size / 2} y={y - size / 2} width={size} height={size} viewBox="0 0 100 100">
    <DieFace face={face} />
  </svg>
);

const BOARD = { x: 134, y: 12, size: 372 };
/** Turns a place on a board that is `units` wide into a place in the picture. */
export const onBoard = (units: number, x: number, y: number): [number, number] => [
  BOARD.x + (x * BOARD.size) / units,
  BOARD.y + (y * BOARD.size) / units,
];

/** A square board with room for somebody on each side. */
export function OnTable({
  units,
  tall = units,
  wall = LILAC,
  board,
  children,
}: {
  units: number;
  /** How high the drawing is, if it is not square. */
  tall?: number;
  wall?: string;
  board: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Room wall={wall}>
      <WoodDefs />
      <rect
        x={BOARD.x - 8}
        y={BOARD.y - 8}
        width={BOARD.size + 16}
        height={(BOARD.size * tall) / units + 16}
        rx="12"
        fill="url(#ayo-wood)"
        stroke="#4f2c14"
        strokeWidth="2"
      />
      <svg
        x={BOARD.x}
        y={BOARD.y}
        width={BOARD.size}
        height={(BOARD.size * tall) / units}
        viewBox={`0 0 ${units} ${tall}`}
      >
        {board}
      </svg>
      {children}
    </Room>
  );
}

/** Shows one thing after another, each in its own place. The last one stays. */
export function Steps({
  from,
  every = 0.45,
  children,
}: {
  from: number;
  every?: number;
  children: readonly ReactNode[];
}) {
  return children.map((child, i) => (
    <At
      key={i}
      at={from + i * every}
      until={i === children.length - 1 ? undefined : from + (i + 1) * every}
      how="fade"
    >
      {child}
    </At>
  ));
}

/** Everybody at the table, and how many can play. The first scene of every board game but Ayo. */
export const Everybody = ({ children }: { children?: ReactNode }) => (
  <Room wall={PALE}>
    <Bust who="tolu" x={92} size={0.72} look={[4, -3]} />
    {(["bayo", "chidinma", "halima"] as const).map((who, i) => (
      <At key={who} at={3.6 + i * 0.7} how="rise">
        <Bust who={who} x={244 + i * 152} size={0.72} look={[-4, -2]} />
      </At>
    ))}
    <Card x={92} y={170} lines={["Just me!"]} size={26} to={[92, 240]} />
    <At at={5.6}>
      <Card x={396} y={150} lines={["We will play you"]} size={30} to={[396, 236]} />
    </At>
    {children}
  </Room>
);

export const Winner = ({ children }: { children?: ReactNode }) => (
  <Room wall={LILAC}>
    <Bust who="bayo" x={104} mood="flat" look={[6, 0]} right={POINT_RIGHT} />
    <Bust who="tolu" x={320} size={0.9} mood="laugh" left={[-6, 130, 14, 40]} right={RAISED} />
    <Bust who="halima" x={536} mood="smile" look={[-6, 0]} left={POINT_LEFT} />
    {children}
  </Room>
);

export const Head = ({ i, x, y, size }: { i: number; x: number; y: number; size: number }) => (
  <Token look={TABLE[i]!} x={x} y={y} size={size} raised />
);
