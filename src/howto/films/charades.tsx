import {
  AQUA,
  At,
  Bust,
  Card,
  Clock,
  Finger,
  FOLDED_LEFT,
  INK,
  LILAC,
  Lively,
  No,
  PALE,
  Phone,
  PLUM,
  POINT_RIGHT,
  Points,
  Poses,
  RAISED,
  RAISED_LEFT,
  Room,
  Tap,
  Words,
  Yes,
  type Film,
} from "../kit";
import { Danfo } from "@/components/art/props";

const running = [
  <Bust
    key="a"
    who="sola"
    x={320}
    mood="worried"
    look={[5, 0]}
    left={[0, 200, 40, 130]}
    right={[200, 230, 222, 160]}
  />,
  <Bust
    key="b"
    who="sola"
    x={328}
    low={8}
    mood="worried"
    look={[5, 0]}
    left={[-10, 230, -24, 160]}
    right={[200, 200, 160, 130]}
  />,
] as const;

export const charades: Film = [
  {
    say: "You need at least 4 people. Split into two teams or more, with at least 2 people in each. The app can shuffle the teams for you.",
    picture: (
      <Room wall={PALE}>
        <path d="M0 0h320v392H0Z" fill={AQUA} />
        <Bust who="tolu" x={92} size={0.72} mood="laugh" />
        <Bust who="sola" x={232} size={0.72} mood="smile" />
        <Bust who="bayo" x={410} size={0.72} mood="smug" />
        <Bust who="auntie" x={550} size={0.72} mood="laugh" />
        <At at={0.6} how="drop">
          <Card x={160} y={110} lines={["Team 1"]} size={38} />
        </At>
        <At at={1} how="drop">
          <Card x={480} y={110} lines={["Team 2"]} size={38} />
        </At>
      </Room>
    ),
  },
  {
    say: "One person acts, and only their own team guesses. The actor holds the phone and starts the clock. Nobody else should see the word.",
    picture: (
      <Room wall={AQUA}>
        <Bust who="sola" x={150} mood="smug" look={[5, 0]} right={[210, 220, 236, 176]} />
        <At at={0.4} how="right">
          <Phone x={424} y={170} size={1.45}>
            <Words x={0} y={-22} lines={["Chasing", "a danfo"]} size={30} />
            <Tap x={0} y={54} label="Start" size={22} />
          </Phone>
          <Finger x={424} y={256} skin="#5b3325" />
        </At>
        <At at={3}>
          <Card x={150} y={104} lines={["For my eyes", "only"]} size={28} to={[150, 214]} />
        </At>
      </Room>
    ),
  },
  {
    say: "Act it out with your body. No talking, no pointing at things in the room, and no begging.",
    picture: (
      <Room wall={PALE}>
        <Poses one={running[0]} two={running[1]} />
        <At at={0.5} how="left">
          <g transform="translate(18 236) scale(.86)">
            <Danfo />
          </g>
        </At>
        <At at={2}>
          <Card x={120} y={80} lines={["Talking"]} size={30} />
          <No x={120} y={128} />
        </At>
        <At at={3.2}>
          <Card x={320} y={80} lines={["Pointing"]} size={30} />
          <No x={320} y={128} />
        </At>
        <At at={5}>
          <Card x={520} y={80} lines={["Begging"]} size={30} />
          <No x={520} y={128} />
        </At>
      </Room>
    ),
  },
  {
    say: "Your team shouts what they think it is. When somebody gets it right, tap Correct, and a new word appears.",
    picture: (
      <Room wall={AQUA}>
        <Lively>
          <Bust who="tolu" x={104} mood="shout" look={[4, 0]} left={RAISED_LEFT} />
        </Lively>
        <Bust who="bayo" x={270} mood="laugh" look={[4, 0]} />
        <At at={0.8} until={3.4}>
          <Card x={120} y={84} lines={["Running late!"]} to={[104, 214]} />
        </At>
        <At at={3.6}>
          <Card x={150} y={84} lines={["Chasing a danfo!"]} to={[104, 214]} />
        </At>
        <Phone x={498} y={180} size={1.45}>
          <At at={0} until={6}>
            <Words x={0} y={-26} lines={["Chasing", "a danfo"]} size={30} />
          </At>
          <At at={6.2}>
            <Words x={0} y={-26} lines={["Spraying", "money"]} size={30} />
          </At>
          <Tap x={0} y={54} label="Correct" size={22} />
        </Phone>
        <At at={4.8} how="rise">
          <Finger x={498} y={262} skin="#5b3325" />
        </At>
      </Room>
    ),
  },
  {
    say: "If you are stuck, tap Skip. You don't lose points, but the clock keeps running. Each turn is 1 minute.",
    picture: (
      <Room wall={LILAC}>
        <Bust
          who="sola"
          x={130}
          mood="worried"
          look={[5, -3]}
          left={[4, 220, 70, 150]}
          right={[196, 220, 130, 150]}
        />
        <Clock x={276} y={120} time="1:00" seconds={8} size={1.3} />
        <Phone x={500} y={180} size={1.45}>
          <Words x={0} y={-26} lines={["Threading", "a needle"]} size={27} />
          <Tap x={0} y={54} label="Skip" size={22} light />
        </Phone>
        <At at={1.4} how="rise">
          <Finger x={500} y={262} skin="#5b3325" />
        </At>
      </Room>
    ),
  },
  {
    say: "When the time is up, check the list together. If something was marked wrong, tap it to change it.",
    picture: (
      <Room wall={AQUA}>
        <Bust
          who="auntie"
          x={104}
          mood="smug"
          look={[5, -2]}
          left={FOLDED_LEFT}
          right={POINT_RIGHT}
        />
        <Bust who="sola" x={560} mood="laugh" look={[-5, -2]} />
        {["Chasing a danfo", "Spraying money", "Threading a needle"].map((text, i) => (
          <At key={text} at={0.6 + i * 0.6} how="rise">
            <rect x="156" y={20 + i * 68} width="350" height="60" rx="18" fill="#fff" />
            <Words x={360} y={50 + i * 68} lines={[text]} size={26} />
            {i < 2 ? <Yes x={190} y={50 + i * 68} /> : <No x={190} y={50 + i * 68} />}
          </At>
        ))}
      </Room>
    ),
  },
  {
    say: "Then the phone goes to the next team. A new person acts each time, and every team gets the same number of turns.",
    picture: (
      <Room wall={PALE}>
        <path d="M0 0h320v392H0Z" fill={AQUA} />
        <Bust who="sola" x={130} mood="smile" look={[5, 0]} right={[210, 210, 240, 170]} />
        <Bust who="bayo" x={510} mood="laugh" look={[-5, 0]} left={[-10, 210, -40, 170]} />
        <g className="film-pass">
          <Phone x={320} y={300} size={0.5} tilt={8}>
            <path d="M-22-34v68l58-34Z" fill={PLUM} />
          </Phone>
        </g>
        <At at={0.5} how="drop">
          <Card x={160} y={96} lines={["Team 1", "2 correct"]} size={34} />
        </At>
        <At at={2.5} how="drop">
          <Card x={480} y={96} lines={["Team 2", "Your turn"]} size={34} fill={INK} ink="#fff" />
        </At>
      </Room>
    ),
  },
  {
    say: "The team with the most correct answers wins, and each person in it gets 2 points. If teams tie, it is 1 point each.",
    picture: (
      <Room wall={LILAC}>
        <Lively>
          <Bust who="tolu" x={200} size={0.86} mood="laugh" left={RAISED_LEFT} right={RAISED} />
        </Lively>
        <Lively delay={0.25}>
          <Bust who="sola" x={440} size={0.86} mood="laugh" left={RAISED_LEFT} right={RAISED} />
        </Lively>
        <At at={0.4} how="drop">
          <Card x={320} y={60} lines={["Team 1 wins!"]} size={40} />
        </At>
        <At at={3}>
          <Points x={200} y={150} n={2} />
        </At>
        <At at={3.3}>
          <Points x={440} y={150} n={2} />
        </At>
      </Room>
    ),
  },
];
