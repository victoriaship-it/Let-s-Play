import type { ReactNode } from "react";
import { CardBack, CardFace, ShapeMark } from "@/boards/last-card/CardFace";
import { SHAPES, type Shape } from "@/boards/last-card/rules";
import {
  At,
  Bust,
  Card,
  Finger,
  FOLDED_LEFT,
  FOLDED_RIGHT,
  LILAC,
  No,
  PALE,
  Phone,
  Room,
  Tap,
  Words,
  Yes,
  type Film,
} from "../kit";
import { Everybody, Winner } from "./boardKit";

type Place = { x: number; y: number; h?: number };
/** A playing card with its middle at x, y. */
const Playing = ({
  x,
  y,
  h = 170,
  shape,
  number,
}: Place & { shape: Shape | null; number: number }) => (
  <svg x={x - h / 2.8} y={y - h / 2} width={h / 1.4} height={h}>
    <CardFace card={{ id: `${shape}${number}`, shape, number }} />
  </svg>
);
const Market = ({ x, y, h = 170 }: Place) => (
  <svg x={x - h / 2.8} y={y - h / 2} width={h / 1.4} height={h}>
    <CardBack />
  </svg>
);

/** Two or three special cards, each with what it does under it. */
const Special = ({ children }: { children: ReactNode }) => <Room wall={PALE}>{children}</Room>;

export const lastCard: Film = [
  {
    say: "Up to 4 people can play. Is it just you? Choose up to 3 characters to play against. Everybody gets 5 cards.",
    picture: (
      <Everybody>
        {[0, 1, 2, 3, 4].map((i) => (
          <At key={i} at={7 + i * 0.25} how="drop">
            <Market x={210 + i * 55} y={60} h={96} />
          </At>
        ))}
      </Everybody>
    ),
  },
  {
    say: "Play a card with the same shape or the same number as the one on the table. The cards you can play stand out.",
    picture: (
      <Room wall={LILAC}>
        <Playing x={320} y={104} shape="circle" number={7} />
        <At at={0.6} how="rise">
          <Playing x={150} y={318} shape="circle" number={3} />
        </At>
        <At at={0.8} how="rise">
          <Playing x={320} y={318} shape="star" number={7} />
        </At>
        <At at={1} how="rise">
          <Playing x={490} y={318} shape="square" number={10} />
        </At>
        <At at={2.4}>
          <Yes x={150} y={424} />
          <Words x={150} y={212} lines={["Same shape"]} size={24} />
        </At>
        <At at={3.6}>
          <Yes x={320} y={424} />
          <Words x={320} y={212} lines={["Same number"]} size={24} />
        </At>
        <At at={5}>
          <No x={490} y={424} />
        </At>
      </Room>
    ),
  },
  {
    say: "Nothing to play? Go to market and pick one card. Then it is the next person's turn.",
    picture: (
      <Room wall={PALE}>
        <Bust who="tolu" x={120} mood="worried" look={[5, -2]} />
        <Market x={360} y={140} />
        <At at={0.4}>
          <Card x={120} y={110} lines={["Nothing!"]} size={30} to={[120, 214]} />
        </At>
        <At at={1.6}>
          <Tap x={440} y={330} label="Go to market" size={30} />
          <Finger x={470} y={336} />
        </At>
        <At at={3.4} how="left">
          <Playing x={520} y={140} shape="triangle" number={4} />
        </At>
      </Room>
    ),
  },
  {
    say: "1 is Hold on, so you play again. 8 is Suspension, so the next person misses a turn.",
    picture: (
      <Special>
        <At at={0.3} how="drop">
          <Playing x={180} y={150} h={220} shape="triangle" number={1} />
          <Words x={180} y={306} lines={["Hold on"]} size={36} />
        </At>
        <At at={1.8}>
          <Card x={180} y={360} lines={["Play again"]} size={26} />
        </At>
        <At at={3.8} how="drop">
          <Playing x={460} y={150} h={220} shape="star" number={8} />
          <Words x={460} y={306} lines={["Suspension"]} size={36} />
        </At>
        <At at={5}>
          <Card x={460} y={360} lines={["Miss a turn"]} size={26} />
        </At>
      </Special>
    ),
  },
  {
    say: "2 is Pick two, and 5 is Pick three. The next person picks the cards, or answers with the same number and passes them on.",
    picture: (
      <Special>
        <At at={0.3} how="drop">
          <Playing x={180} y={150} h={220} shape="circle" number={2} />
          <Words x={180} y={306} lines={["Pick two"]} size={36} />
        </At>
        <At at={2} how="drop">
          <Playing x={460} y={150} h={220} shape="square" number={5} />
          <Words x={460} y={306} lines={["Pick three"]} size={36} />
        </At>
        <At at={7} how="left">
          <Playing x={250} y={176} h={220} shape="star" number={2} />
        </At>
        <At at={8}>
          <Card x={215} y={366} lines={["Now pick four!"]} size={26} />
        </At>
      </Special>
    ),
  },
  {
    say: "14 is General market. Everybody else picks one card, and you play again.",
    picture: (
      <Room wall={LILAC}>
        <At at={0.3} how="drop">
          <Playing x={320} y={108} h={180} shape="cross" number={14} />
        </At>
        {(["bayo", "chidinma", "halima"] as const).map((who, i) => (
          <g key={who}>
            <Bust who={who} x={110 + i * 210} size={0.62} mood="worried" />
            <At at={2 + i * 0.5} how="drop">
              <Market x={[110, 450, 540][i]!} y={130} h={96} />
            </At>
          </g>
        ))}
        <At at={0.8}>
          <Words x={320} y={226} lines={["General market"]} size={34} />
        </At>
      </Room>
    ),
  },
  {
    say: "20 is I need. It goes on any shape. Then you choose the shape that the next person must play.",
    picture: (
      <Room wall={PALE}>
        <At at={0.3} how="drop">
          <Playing x={320} y={126} h={210} shape={null} number={20} />
        </At>
        {SHAPES.map((shape, i) => (
          <At key={shape} at={2.8 + i * 0.2}>
            <g transform={`translate(${96 + i * 112} 312)`}>
              <rect x="-46" y="-46" width="92" height="92" rx="20" fill="#fff" />
              <ShapeMark shape={shape} />
            </g>
          </At>
        ))}
        <At at={5}>
          <Card x={526} y={130} lines={["I need", "star!"]} size={34} to={[544, 262]} />
        </At>
      </Room>
    ),
  },
  {
    say: "If you share one phone, pass it round. Your cards stay hidden until you say that it is you.",
    picture: (
      <Room wall={LILAC}>
        <Bust
          who="bayo"
          x={96}
          mood="flat"
          look={[-6, -2]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <At at={0.3} how="right">
          <Phone x={440} y={196} size={1.6}>
            <Words x={0} y={-48} lines={["Pass to", "Halima"]} size={22} />
            <Tap x={0} y={36} label="It's me" size={20} />
          </Phone>
          <Finger x={440} y={256} />
        </At>
        <At at={1.4}>
          <Card x={150} y={110} lines={["I'm not", "looking!"]} size={30} to={[110, 214]} />
        </At>
      </Room>
    ),
  },
  {
    say: "When you have one card left, tap Last card before the time runs out. If you forget, you pick two cards.",
    picture: (
      <Room wall={PALE}>
        <Bust who="tolu" x={130} mood="shout" look={[5, 0]} />
        <Playing x={250} y={300} h={120} shape="star" number={7} />
        <At at={2}>
          <Tap x={480} y={150} label="Last card!" size={36} />
          <Finger x={520} y={160} />
        </At>
        <At at={2.8}>
          <Card x={150} y={90} lines={["Last card!"]} size={36} to={[130, 214]} />
        </At>
        <At at={6}>
          <Words x={480} y={250} lines={["Or pick two"]} size={30} />
          <Market x={440} y={334} h={120} />
          <Market x={510} y={334} h={120} />
        </At>
      </Room>
    ),
  },
  {
    say: "The first person with no cards left wins. If the market finishes twice, the person with the lowest cards wins.",
    picture: (
      <Winner>
        <At at={0.4} how="drop">
          <Card x={320} y={66} lines={["No cards left!"]} size={38} to={[320, 180]} />
        </At>
      </Winner>
    ),
  },
];
