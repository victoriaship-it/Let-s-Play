import type { ReactNode } from "react";
import { Hole, WoodDefs } from "@/boards/ayo/Wood";
import { sowPath } from "@/boards/ayo/rules";
import {
  At,
  Bust,
  Card,
  Finger,
  LILAC,
  PALE,
  POINT_LEFT,
  POINT_RIGHT,
  Room,
  Words,
  type Film,
} from "../kit";
import { Steps, Winner } from "./boardKit";

const FULL = Array<number>(12).fill(4);
const SIZE = 84;
const holeAt = (hole: number): [number, number] =>
  hole < 6 ? [66 + hole * 101.6, 286] : [66 + (11 - hole) * 101.6, 178];

/** The seeds in every hole. The wood is drawn once, underneath. */
const Holes = ({
  holes,
  rings = {},
}: {
  holes: readonly number[];
  rings?: Record<number, string>;
}) => (
  <>
    {holes.map((count, hole) => {
      const [x, y] = holeAt(hole);
      return (
        <g key={hole}>
          <svg x={x - SIZE / 2} y={y - SIZE / 2} width={SIZE} height={SIZE} viewBox="0 0 100 100">
            <Hole count={count} ring={rings[hole]} />
          </svg>
          <Words x={x} y={hole < 6 ? 346 : 118} lines={[String(count)]} size={26} fill="#ffe9cf" />
        </g>
      );
    })}
  </>
);

const Table = ({ wall = LILAC, children }: { wall?: string; children: ReactNode }) => (
  <Room wall={wall}>
    <WoodDefs />
    <rect x="10" y="104" width="620" height="280" rx="44" fill="#4f2c14" />
    <rect x="10" y="92" width="620" height="280" rx="44" fill="url(#ayo-wood)" />
    <rect x="10" y="92" width="620" height="280" rx="44" filter="url(#ayo-grain)" />
    {children}
  </Room>
);

/** The board after each seed has dropped. */
function sowing(before: readonly number[], from: number) {
  const holes = [...before];
  holes[from] = 0;
  return [
    <Holes key="lift" holes={holes} rings={{ [from]: "#ffe3bd" }} />,
    ...sowPath(before, from).map((hole, i) => {
      holes[hole]!++;
      return <Holes key={i} holes={[...holes]} rings={{ [hole]: "#fff" }} />;
    }),
  ];
}
const AQUA_RING = "#58cdcb";
const changed = (holes: readonly number[], changes: Record<number, number>) =>
  holes.map((count, hole) => changes[hole] ?? count);

/** Two holes on the other side are about to be captured: 7 has 1 seed and 6 has 2. */
const CATCH = [0, 5, 2, 1, 4, 3, 2, 1, 5, 4, 1, 6];
const [caughtBoth] = [changed(CATCH, { 5: 0, 6: 3, 7: 2, 8: 6 })];

export const ayo: Film = [
  {
    say: "Ayo is for two people. If it is just you, a character plays against you. The bottom row is for the first person, and the top row is for the other.",
    picture: (
      <Table>
        <Holes holes={FULL} />
        <At at={6.4}>
          <Card x={320} y={418} lines={["First person"]} size={26} />
        </At>
        <At at={9}>
          <Card x={320} y={50} lines={["The other person"]} size={26} />
        </At>
      </Table>
    ),
  },
  {
    say: "There are 48 seeds, with 4 in every hole. When it is your turn, tap one of your holes.",
    picture: (
      <Table wall={PALE}>
        <Holes
          holes={FULL}
          rings={Object.fromEntries([0, 1, 2, 3, 4, 5].map((h) => [h, "#ffe3bd"]))}
        />
        <At at={0.4}>
          <Card x={320} y={50} lines={["48 seeds"]} size={34} />
        </At>
        <At at={5}>
          <Finger x={holeAt(2)[0]} y={holeAt(2)[1] + 10} />
        </At>
      </Table>
    ),
  },
  {
    say: "The seeds drop one by one into the next holes. They go to the right along the bottom, and come back along the top.",
    picture: (
      <Table>
        <Steps from={0} every={1.1}>
          {[<Holes key="before" holes={FULL} rings={{ 3: "#ffe3bd" }} />, ...sowing(FULL, 3)]}
        </Steps>
      </Table>
    ),
  },
  {
    say: "If your last seed makes 2 or 3 in a hole on the other side, you capture all the seeds in that hole.",
    picture: (
      <Table wall={PALE}>
        <Steps from={0} every={1.1}>
          {[
            <Holes key="before" holes={changed(CATCH, { 5: 2, 6: 4 })} rings={{ 5: "#ffe3bd" }} />,
            ...sowing(changed(CATCH, { 5: 2, 6: 4 }), 5),
            <Holes
              key="mine"
              holes={changed(CATCH, { 5: 0, 6: 5, 7: 2 })}
              rings={{ 7: AQUA_RING }}
            />,
          ]}
        </Steps>
        <At at={5}>
          <Card x={320} y={418} lines={["2 seeds for you!"]} size={28} />
        </At>
      </Table>
    ),
  },
  {
    say: "Then check the hole just before it. If that one is also theirs and has 2 or 3, you capture it too. Keep going back until one does not.",
    picture: (
      <Table>
        <Steps from={0} every={3}>
          {[
            <Holes key="one" holes={changed(caughtBoth, { 8: 5 })} rings={{ 7: AQUA_RING }} />,
            <Holes
              key="two"
              holes={changed(caughtBoth, { 8: 5 })}
              rings={{ 7: AQUA_RING, 6: AQUA_RING }}
            />,
          ]}
        </Steps>
        <At at={5}>
          <Card x={320} y={418} lines={["2 and 3 make 5"]} size={28} />
        </At>
      </Table>
    ),
  },
  {
    say: "If the other person has no seeds left, you must play some into their side, so that they can carry on.",
    picture: (
      <Table wall={PALE}>
        <Steps from={0} every={1.4}>
          {[
            <Holes
              key="before"
              holes={[2, 0, 1, 0, 3, 4, 0, 0, 0, 0, 0, 0]}
              rings={{ 5: "#ffe3bd" }}
            />,
            ...sowing([2, 0, 1, 0, 3, 4, 0, 0, 0, 0, 0, 0], 5),
          ]}
        </Steps>
        <At at={0.6} until={4}>
          <Card x={320} y={50} lines={["I have nothing!"]} size={30} />
        </At>
        <At at={5}>
          <Card x={320} y={50} lines={["Thank you"]} size={30} />
        </At>
      </Table>
    ),
  },
  {
    say: "You can't capture everything they have left. If nobody can carry on, each person keeps the seeds on their own side.",
    picture: (
      <Room wall={PALE}>
        <Bust who="tolu" x={150} mood="smile" look={[5, 0]} right={POINT_RIGHT} />
        <Bust who="kunle" x={490} mood="smug" look={[-5, 0]} left={POINT_LEFT} />
        <At at={4.6}>
          <Card x={150} y={110} lines={["These", "are mine"]} size={32} to={[150, 214]} />
        </At>
        <At at={5.4}>
          <Card x={490} y={110} lines={["And these", "are mine"]} size={32} to={[490, 214]} />
        </At>
      </Room>
    ),
  },
  {
    say: "The first person to capture more than 24 seeds wins, because that is more than half.",
    picture: (
      <Winner>
        <At at={0.4} how="drop">
          <Card x={320} y={66} lines={["25 seeds!"]} size={40} to={[320, 180]} />
        </At>
      </Winner>
    ),
  },
];
