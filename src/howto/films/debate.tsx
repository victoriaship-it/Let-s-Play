import {
  AQUA,
  At,
  Bust,
  Card,
  Clock,
  CORAL,
  FOLDED_LEFT,
  FOLDED_RIGHT,
  LILAC,
  Lively,
  PALE,
  Points,
  POINT_LEFT,
  POINT_RIGHT,
  RAISED,
  RAISED_LEFT,
  Room,
  Words,
  type Film,
} from "../kit";

const Sides = () => (
  <>
    <path d="M0 0h320v392H0Z" fill={CORAL} />
    <path d="M320 0h320v392H320Z" fill={AQUA} />
  </>
);

export const debate: Film = [
  {
    say: "You need at least 3 people: two to argue, and somebody to vote. The app picks a topic for you. Here is one.",
    picture: (
      <Room wall={AQUA}>
        <Bust
          who="auntie"
          x={110}
          mood="smug"
          look={[4, -4]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <Bust who="tolu" x={320} mood="smile" look={[0, -5]} />
        <Bust who="bayo" x={530} mood="laugh" look={[-4, -4]} />
        <At at={2} how="drop">
          <Card x={320} y={104} lines={["A small wedding is", "better than an owambe"]} size={36} />
        </At>
      </Room>
    ),
  },
  {
    say: "The app also picks who argues For and who argues Against. You don't choose your side.",
    picture: (
      <Room wall={AQUA}>
        <Sides />
        <Bust who="auntie" x={160} mood="worried" look={[0, -5]} />
        <Bust who="bayo" x={480} mood="laugh" look={[0, -5]} />
        <At at={0.8} how="drop">
          <Card x={160} y={110} lines={["For"]} size={50} />
        </At>
        <At at={2.2} how="drop">
          <Card x={480} y={110} lines={["Against"]} size={50} />
        </At>
      </Room>
    ),
  },
  {
    say: "You must defend your side with your full chest, even if you don't believe one word of it.",
    picture: (
      <Room wall={LILAC}>
        <Bust
          who="auntie"
          x={320}
          size={0.92}
          mood="shout"
          look={[0, 0]}
          left={[4, 200, 40, 150]}
          right={RAISED}
        />
        <At at={0.5}>
          <Card
            x={140}
            y={96}
            lines={["Small weddings", "are the best!"]}
            size={28}
            to={[270, 250]}
          />
        </At>
        <At at={3}>
          <circle cx="440" cy="196" r="9" fill="#fff" />
          <circle cx="462" cy="172" r="13" fill="#fff" />
          <Card x={510} y={104} lines={["I invited", "600 people"]} size={28} />
        </At>
      </Room>
    ),
  },
  {
    say: "Both sides get 1 minute to prepare. Think of your points, and think of what the other side will say.",
    picture: (
      <Room wall={AQUA}>
        <Sides />
        <Bust who="auntie" x={140} mood="flat" look={[-3, -5]} left={[4, 220, 70, 150]} />
        <Bust who="bayo" x={500} mood="flat" look={[3, -5]} right={[196, 220, 130, 150]} />
        <Clock x={320} y={150} time="1:00" seconds={8} size={1.4} />
        <At at={2}>
          <Card x={130} y={90} lines={["Less rice", "to cook"]} size={26} />
        </At>
        <At at={4.4}>
          <Card x={516} y={90} lines={["But where is", "the party?"]} size={26} />
        </At>
      </Room>
    ),
  },
  {
    say: "For speaks first, for a minute and a half. Let them finish. No interrupting, even when it hurts.",
    picture: (
      <Room wall={CORAL}>
        <Lively>
          <Bust who="auntie" x={150} size={0.86} mood="shout" look={[5, 0]} right={POINT_RIGHT} />
        </Lively>
        <Bust
          who="bayo"
          x={500}
          mood="worried"
          look={[-5, 0]}
          left={[4, 220, 80, 176]}
          right={[196, 220, 120, 176]}
        />
        <Clock x={350} y={96} time="1:30" seconds={8} />
        <At at={0.8}>
          <Card x={146} y={84} lines={["You will save", "money!"]} size={28} to={[150, 200]} />
        </At>
        <At at={4}>
          <Card x={520} y={100} lines={["But..."]} size={30} to={[500, 214]} />
        </At>
      </Room>
    ),
  },
  {
    say: "Then Against gets the same time. After that, each side has 45 seconds to reply to what the other side said.",
    picture: (
      <Room wall={AQUA}>
        <Bust
          who="auntie"
          x={130}
          mood="smug"
          look={[5, 0]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <Lively>
          <Bust
            who="bayo"
            x={490}
            size={0.86}
            mood="shout"
            look={[-5, 0]}
            left={POINT_LEFT}
            right={RAISED}
          />
        </Lively>
        <Clock x={310} y={110} time="1:30" seconds={5} />
        <At at={5}>
          <Clock x={310} y={110} time="0:45" seconds={4} />
        </At>
        <At at={0.8}>
          <Card x={496} y={70} lines={["Who will", "spray me?"]} size={27} to={[480, 200]} />
        </At>
        <At at={5.6}>
          <Card x={134} y={84} lines={["Spray", "yourself!"]} size={27} to={[130, 212]} />
        </At>
      </Room>
    ),
  },
  {
    say: "Everybody else votes by raising a hand. Vote for the better argument, not the side you agree with. Debaters don't vote.",
    picture: (
      <Room wall={LILAC}>
        <Bust who="tolu" x={110} mood="laugh" look={[3, 0]} right={RAISED} />
        <Bust who="sola" x={320} mood="smile" look={[0, 0]} right={RAISED} />
        <Bust
          who="chidinma"
          x={530}
          mood="smug"
          look={[-3, 0]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <At at={0.5} how="drop">
          <Card x={320} y={84} lines={["Who argued better?"]} size={42} />
        </At>
      </Room>
    ),
  },
  {
    say: "Each person on the winning side gets 2 points. If it is a tie, everybody who debated gets 1.",
    picture: (
      <Room wall={PALE}>
        <Bust
          who="auntie"
          x={150}
          mood="flat"
          look={[5, 0]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <Lively>
          <Bust who="bayo" x={420} size={0.92} mood="laugh" left={RAISED_LEFT} right={RAISED} />
        </Lively>
        <At at={0.4} how="drop">
          <Card x={330} y={64} lines={["Against wins!"]} size={42} />
        </At>
        <At at={1.8}>
          <Points x={560} y={150} n={2} />
        </At>
        <At at={5}>
          <Words x={150} y={180} lines={["Next time"]} size={28} />
        </At>
      </Room>
    ),
  },
];
