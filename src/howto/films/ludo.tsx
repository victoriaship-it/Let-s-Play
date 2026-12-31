import { Counter } from "@/boards/Counter";
import { Board, COLOURS, spotOf } from "@/boards/ludo/Board";
import { cornersFor, HOME, YARD } from "@/boards/ludo/rules";
import { At, Card, PALE, Room, Tap, Words, Yes, Finger, type Film } from "../kit";
import { Dice, Everybody, onBoard, OnTable, Steps, TABLE, Winner } from "./boardKit";

const CORNERS = cornersFor(4);
/** The corner at the bottom left, and the one across from it. */
const MINE = 3;
const THEIRS = 1;

function Piece({ corner, steps, piece = 0 }: { corner: number; steps: number; piece?: number }) {
  const [x, y] = spotOf(corner, steps, piece);
  const [cx, cy] = onBoard(15, x + 0.5, y + 0.5);
  return (
    <g transform={`translate(${cx} ${cy}) scale(32)`}>
      <Counter colour={COLOURS[corner]!} />
    </g>
  );
}

/** The pieces that are still waiting, for each corner. */
const Waiting = ({ out = [] }: { out?: readonly number[] }) =>
  CORNERS.flatMap((corner) =>
    [0, 1, 2, 3].map((piece) =>
      piece === 0 && out.includes(corner) ? null : (
        <Piece key={`${corner}${piece}`} corner={corner} steps={YARD} piece={piece} />
      ),
    ),
  );

const walk = (corner: number, from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => (
    <Piece key={i} corner={corner} steps={from + i} />
  ));

const board = <Board seats={TABLE.map((look) => ({ look }))} corners={CORNERS} />;

export const ludo: Film = [
  {
    say: "Up to 4 people can play. Is it just you? Choose up to 3 characters to play against. Everybody gets one corner and four pieces.",
    picture: (
      <Everybody>
        {COLOURS.map((colour, i) => (
          <At key={colour} at={7 + i * 0.3}>
            <g transform={`translate(${182 + i * 92} 62)`}>
              {[-15, 15].flatMap((x) =>
                [-15, 15].map((y) => (
                  <g key={`${x}${y}`} transform={`translate(${x} ${y}) scale(34)`}>
                    <Counter colour={colour} />
                  </g>
                )),
              )}
            </g>
          </At>
        ))}
      </Everybody>
    ),
  },
  {
    say: "When it is your turn, tap Roll the dice. You roll two. You need a 6 on one of them to bring a piece out of your corner.",
    picture: (
      <OnTable units={15} board={board}>
        <Waiting out={[MINE]} />
        <Steps from={0} every={4.6}>
          {[
            <Piece key="in" corner={MINE} steps={YARD} />,
            <Piece key="out" corner={MINE} steps={0} />,
          ]}
        </Steps>
        <Steps from={0} every={0.7}>
          {[
            [2, 5],
            [5, 3],
            [1, 4],
            [4, 2],
            [6, 3],
          ].map(([a, b]) => (
            <g key={a}>
              <Dice x={70} y={110} face={a!} />
              <Dice x={70} y={206} face={b!} />
            </g>
          ))}
        </Steps>
        <At at={0.3} until={2.8}>
          <Tap x={320} y={418} label="Roll the dice" />
          <Finger x={350} y={418} />
        </At>
        <At at={3.4}>
          <Card x={576} y={150} lines={["A", "six!"]} size={30} />
        </At>
      </OnTable>
    ),
  },
  {
    say: "Each number is a move of its own. Tap the number you want to use, then tap the piece that should take it. One piece can take both.",
    picture: (
      <OnTable units={15} wall={PALE} board={board}>
        <Waiting out={[MINE]} />
        <At at={2.6} until={6.4}>
          <rect x="22" y="62" width="96" height="96" rx="24" fill="#fff" />
        </At>
        <At at={8} how="fade">
          <rect x="22" y="158" width="96" height="96" rx="24" fill="#fff" />
        </At>
        <Dice x={70} y={110} face={5} />
        <Dice x={70} y={206} face={2} />
        <Steps from={4.6} every={0.4}>
          {walk(MINE, 0, 5)}
        </Steps>
        <At at={0} until={4.6} how="fade">
          <Piece corner={MINE} steps={0} />
        </At>
        <At at={2.8} until={3.8}>
          <Finger x={82} y={126} />
        </At>
        <At at={3.9} until={4.7}>
          <Finger
            x={onBoard(15, ...spotOf(MINE, 0, 0))[0] + 12}
            y={onBoard(15, ...spotOf(MINE, 0, 0))[1] + 12}
          />
        </At>
        <At at={8.2}>
          <Card x={576} y={150} lines={["Now", "the 2"]} size={28} />
          <Finger x={82} y={222} />
        </At>
      </OnTable>
    ),
  },
  {
    say: "If you land on somebody, they go back to their corner and start again. But nobody can be caught on a star.",
    picture: (
      <OnTable units={15} board={board}>
        <Waiting out={[MINE, THEIRS]} />
        <Steps from={0} every={3.4}>
          {[
            <Piece key="there" corner={THEIRS} steps={37} />,
            <Piece key="back" corner={THEIRS} steps={YARD} />,
          ]}
        </Steps>
        <Steps from={0.8} every={0.85}>
          {walk(MINE, 8, 11)}
        </Steps>
        <At at={3.6}>
          <Card x={70} y={150} lines={["Go", "back!"]} size={30} />
        </At>
        <At at={6.4}>
          <Card x={576} y={140} lines={["Stars", "are", "safe"]} size={26} />
          <Yes x={576} y={212} />
        </At>
      </OnTable>
    ),
  },
  {
    say: "Two sixes give you one more roll. So does catching somebody, or bringing a piece home.",
    picture: (
      <Room wall={PALE}>
        <At at={0.4}>
          <Dice x={66} y={110} face={6} />
          <Dice x={156} y={110} face={6} />
          <Yes x={110} y={196} />
        </At>
        <At at={2.4}>
          <Card x={320} y={110} lines={["You caught", "somebody"]} size={28} />
          <Yes x={320} y={196} />
        </At>
        <At at={4}>
          <Card x={534} y={110} lines={["A piece", "got home"]} size={28} />
          <Yes x={534} y={196} />
        </At>
        <At at={5.6}>
          <Card x={320} y={306} lines={["Roll again!"]} size={36} />
        </At>
      </Room>
    ),
  },
  {
    say: "After going all the way round, your piece turns into your own colour. You need the exact number to bring it home.",
    picture: (
      <OnTable units={15} board={board}>
        <Waiting out={[MINE]} />
        <Steps from={0.3} every={0.6}>
          {[
            ...walk(MINE, 47, 53),
            // It waits here until the right number comes.
            <Piece key="wait" corner={MINE} steps={53} />,
            <Piece key="wait more" corner={MINE} steps={53} />,
            <Piece key="still" corner={MINE} steps={53} />,
            ...walk(MINE, 54, HOME).map((piece, i) => <g key={`home${i}`}>{piece}</g>),
          ]}
        </Steps>
        <At at={5.6}>
          <Dice x={70} y={150} face={3} />
        </At>
        <At at={7.8}>
          <Card x={576} y={150} lines={["Home!"]} size={27} />
        </At>
      </OnTable>
    ),
  },
  {
    say: "The first person to bring all their pieces home wins. In a hurry? Choose 2 pieces each, and finish faster.",
    picture: (
      <Winner>
        <At at={0.4} how="drop">
          <Card x={320} y={66} lines={["All home!"]} size={40} to={[320, 180]} />
        </At>
        <At at={4.6}>
          <Tap x={120} y={150} label="2 pieces" size={26} />
          <Words x={530} y={150} lines={["Quicker"]} size={30} />
        </At>
      </Winner>
    ),
  },
];
