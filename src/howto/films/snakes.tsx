import { Board, spotOf } from "@/boards/snakes/Board";
import { At, Card, PALE, Room, Tap, Finger, Words, Yes, type Film } from "../kit";
import { Dice, Everybody, Head, onBoard, OnTable, Steps, Winner } from "./boardKit";

const At100 = ({ square, i = 0 }: { square: number; i?: number }) => {
  const [x, y] = onBoard(10, ...spotOf(square));
  return <Head i={i} x={x} y={y} size={46} />;
};
const board = <Board />;
const walk = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => <At100 key={i} square={from + i} />);

export const snakes: Film = [
  {
    say: "Up to 4 people can play. Is it just you? Choose up to 3 characters to play against. Everybody waits at the start.",
    picture: (
      <Everybody>
        <At at={7} how="drop">
          <Card x={320} y={58} lines={["Start"]} size={34} />
        </At>
      </Everybody>
    ),
  },
  {
    say: "Tap Roll the dice. Your character moves that number of squares by itself, going from 1 all the way to 100.",
    picture: (
      <OnTable units={10} board={board}>
        <At at={0.3} until={2.2}>
          <Tap x={320} y={418} label="Roll the dice" />
          <Finger x={350} y={418} />
        </At>
        <At at={1.8}>
          <Dice x={70} y={150} face={3} />
        </At>
        <Steps from={2.4} every={0.9}>
          {walk(1, 3)}
        </Steps>
      </OnTable>
    ),
  },
  {
    say: "Stop at the bottom of a ladder, and you climb straight to the top. Enjoy it while it lasts.",
    picture: (
      <OnTable units={10} wall={PALE} board={board}>
        <Steps from={0.2} every={0.8}>
          {[2, 3, 4, 4, 23].map((square, i) => (
            <At100 key={i} square={square} />
          ))}
        </Steps>
        <At at={3.8}>
          <Card x={70} y={150} lines={["Up!"]} size={36} />
        </At>
      </OnTable>
    ),
  },
  {
    say: "Stop on a snake's head, and it takes you down to its tail. Don't cry. Everybody has been there.",
    picture: (
      <OnTable units={10} board={board}>
        <Steps from={0.2} every={0.8}>
          {[45, 46, 47, 47, 26].map((square, i) => (
            <At100 key={i} square={square} />
          ))}
        </Steps>
        <At at={3.8}>
          <Card x={572} y={150} lines={["Ah!"]} size={36} />
        </At>
      </OnTable>
    ),
  },
  {
    say: "Only the square you stop on counts. If you pass over a ladder or a snake, nothing happens to you.",
    picture: (
      <OnTable units={10} wall={PALE} board={board}>
        <At at={0.2}>
          <Dice x={70} y={150} face={4} />
        </At>
        <Steps from={0.6} every={0.9}>
          {walk(34, 38)}
        </Steps>
        <At at={5}>
          <Card x={576} y={150} lines={["Safe!"]} size={27} />
          <Yes x={576} y={204} />
        </At>
      </OnTable>
    ),
  },
  {
    say: "If you roll a 6, you get one more roll. After that, it is the next person's turn.",
    picture: (
      <Room wall={PALE}>
        <At at={0.4} how="drop">
          <Dice x={180} y={190} face={6} size={190} />
        </At>
        <At at={2}>
          <Card x={460} y={130} lines={["One more", "roll"]} size={44} />
        </At>
        <At at={4.6}>
          <Head i={0} x={380} y={296} size={110} />
          <Words x={460} y={296} lines={["→"]} size={50} />
          <Head i={1} x={540} y={296} size={110} />
        </At>
      </Room>
    ),
  },
  {
    say: "You need the exact number to land on 100. If you are on 97, that is a 3. The first person there wins.",
    picture: (
      <OnTable units={10} board={board}>
        <At at={4}>
          <Dice x={70} y={150} face={3} />
        </At>
        <Steps from={0} every={5}>
          {[<At100 key="wait" square={97} />, <g key="gone" />]}
        </Steps>
        <Steps from={5} every={0.7}>
          {walk(98, 100)}
        </Steps>
        <At at={7}>
          <Card x={576} y={150} lines={["I", "won!"]} size={30} />
        </At>
      </OnTable>
    ),
  },
  {
    say: "When somebody wins, everybody can play again, and a different person starts.",
    picture: (
      <Winner>
        <At at={0.4} how="drop">
          <Card x={320} y={66} lines={["Play again?"]} size={38} to={[320, 180]} />
        </At>
      </Winner>
    ),
  },
];
