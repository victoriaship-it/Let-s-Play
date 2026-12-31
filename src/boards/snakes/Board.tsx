import { Ladder, Snake } from "./Creatures";
import { LADDERS, SNAKES } from "./rules";

type Spot = readonly [x: number, y: number];

/** The middle of a square. The numbers go left to right, then right to left, from the bottom up. */
export function spotOf(square: number): Spot {
  const row = Math.floor((square - 1) / 10);
  const along = (square - 1) % 10;
  return [(row % 2 ? 9 - along : along) + 0.5, 9.5 - row];
}

/** Ladders stand a little to the right, so that you can still read the numbers. */
const beside = (square: number): Spot => {
  const [x, y] = spotOf(square);
  return [x + 0.14, y];
};

const SQUARES = Array.from({ length: 100 }, (_, i) => i + 1);

export function Board() {
  return (
    <>
      {SQUARES.map((n) => {
        const [x, y] = spotOf(n);
        const dark = (Math.floor(x) + Math.floor(y)) % 2 === 0;
        return (
          <g key={n}>
            <rect
              x={x - 0.5}
              y={y - 0.5}
              width="1"
              height="1"
              stroke="#6b5a94"
              strokeWidth=".025"
              fill={n === 100 ? "#ffcb52" : dark ? "#cdb0f5" : "#fbf9ff"}
            />
            <text x={x - 0.42} y={y - 0.2} fontSize=".27" fill="#2c2a4a" className="font-bold">
              {n}
            </text>
          </g>
        );
      })}
      {Object.entries(LADDERS).map(([from, to]) => (
        <Ladder key={from} from={beside(Number(from))} to={beside(to)} />
      ))}
      {Object.entries(SNAKES).map(([head, tail], i) => (
        <Snake key={head} head={spotOf(Number(head))} tail={spotOf(tail)} skin={i} />
      ))}
    </>
  );
}
