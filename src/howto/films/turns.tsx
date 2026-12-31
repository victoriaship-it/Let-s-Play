import { Microphone } from "@/components/art/props";
import {
  AQUA,
  At,
  Bust,
  Card,
  Clock,
  FOLDED_LEFT,
  FOLDED_RIGHT,
  INK,
  LILAC,
  Lively,
  No,
  PALE,
  Phone,
  POINT_LEFT,
  POINT_RIGHT,
  Points,
  RAISED,
  RAISED_LEFT,
  Room,
  Tap,
  Words,
  Yes,
  type Film,
} from "../kit";

const Broom = ({ x, y, size }: { x: number; y: number; size: number }) => (
  <g transform={`translate(${x - size / 2} ${y - size / 2})`}>
    <rect width={size} height={size} rx="24" fill="#fff" />
    <image
      href="/products/broom.webp"
      x="8"
      y="8"
      width={size - 16}
      height={size - 16}
      preserveAspectRatio="xMidYMid slice"
    />
  </g>
);

export const pitchMe: Film = [
  {
    say: "You need at least 3 people. One person sells, one person buys, and everybody else judges. Then it is the next person's turn to sell.",
    picture: (
      <Room wall={LILAC}>
        <Bust who="bayo" x={110} mood="laugh" look={[4, 0]} />
        <Bust
          who="auntie"
          x={320}
          mood="smug"
          look={[-4, 0]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <Bust who="tolu" x={530} mood="smile" look={[-4, 0]} />
        <At at={1.8} how="drop">
          <Card x={110} y={140} lines={["Seller"]} size={36} />
        </At>
        <At at={2.8} how="drop">
          <Card x={320} y={140} lines={["Buyer"]} size={36} />
        </At>
        <At at={3.8} how="drop">
          <Card x={530} y={140} lines={["Judge"]} size={36} />
        </At>
      </Room>
    ),
  },
  {
    say: "First, the buyer takes the phone and secretly sees the one thing that will make them buy. Buyer, don't tell anybody.",
    picture: (
      <Room wall={PALE}>
        <Bust who="auntie" x={170} mood="smug" look={[5, -2]} right={[210, 210, 236, 170]} />
        <At at={0.4} how="right">
          <Phone x={440} y={184} size={1.6}>
            <Words x={0} y={-56} lines={["You will", "only buy if"]} size={20} />
            <Words x={0} y={30} lines={["the seller", "sings, even", "a little"]} size={24} />
          </Phone>
        </At>
        <At at={4}>
          <Card x={170} y={100} lines={["Hmm. OK."]} size={32} to={[170, 206]} />
        </At>
      </Room>
    ),
  },
  {
    say: "Now the seller sees the product, and it is always something useless. Like a broom with four sticks.",
    picture: (
      <Room wall={LILAC}>
        <Bust who="bayo" x={140} mood="worried" look={[5, -2]} left={[4, 220, 70, 150]} />
        <At at={0.6}>
          <Broom x={440} y={140} size={210} />
        </At>
        <At at={3}>
          <Card x={440} y={298} lines={["A broom with", "four sticks"]} size={30} />
        </At>
      </Room>
    ),
  },
  {
    say: "The seller has 1 minute to sell it. Try everything: beg, praise, give a discount, tell a story. One of them may be the secret.",
    picture: (
      <Room wall={PALE}>
        <Lively>
          <Bust who="bayo" x={130} mood="shout" look={[5, 0]} right={POINT_RIGHT} />
        </Lively>
        <Broom x={320} y={300} size={120} />
        <Bust
          who="auntie"
          x={520}
          mood="flat"
          look={[-5, 0]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <Clock x={530} y={100} time="1:00" seconds={9} />
        <At at={0.8} until={3.6}>
          <Card x={190} y={104} lines={["My boss!", "My chairman!"]} size={30} to={[134, 214]} />
        </At>
        <At at={3.8} until={6.8}>
          <Card
            x={190}
            y={104}
            lines={["Only 4 sticks,", "so it's light!"]}
            size={30}
            to={[134, 214]}
          />
        </At>
        <At at={7}>
          <Card
            x={190}
            y={104}
            lines={["La la laaa,", "buy my broom!"]}
            size={30}
            to={[134, 214]}
          />
        </At>
      </Room>
    ),
  },
  {
    say: "The buyer can ask any question, but must keep a straight face, even when the seller says the right thing.",
    picture: (
      <Room wall={LILAC}>
        <Bust
          who="auntie"
          x={220}
          size={0.92}
          mood="flat"
          look={[5, 0]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <Bust who="bayo" x={500} mood="worried" look={[-5, 0]} />
        <At at={0.8}>
          <Card
            x={210}
            y={84}
            lines={["Does it come", "with a warranty?"]}
            size={28}
            to={[216, 186]}
          />
        </At>
        <At at={4}>
          <Card x={500} y={120} lines={["Ah. Yes?"]} size={28} to={[500, 216]} />
        </At>
      </Room>
    ),
  },
  {
    say: "When the time is up, the secret comes out. Everybody except the seller raises a hand: did the seller find it?",
    picture: (
      <Room wall={PALE}>
        <Bust who="bayo" x={104} mood="worried" look={[5, -4]} />
        <Bust who="auntie" x={320} mood="laugh" right={RAISED} />
        <Bust who="tolu" x={536} mood="laugh" right={RAISED} />
        <At at={0.8} how="drop">
          <Card
            x={320}
            y={84}
            lines={["The secret was:", "the seller sings"]}
            size={36}
            fill={INK}
            ink="#fff"
          />
        </At>
      </Room>
    ),
  },
  {
    say: "If the seller found the secret, that is 3 points. If not, but the room would still buy it, that is 2 points. If nobody is convinced, carry your market and go.",
    picture: (
      <Room wall={LILAC}>
        <Lively>
          <Bust who="bayo" x={104} mood="laugh" look={[4, -3]} left={RAISED_LEFT} />
        </Lively>
        {(
          [
            ["Found the secret", 3],
            ["Sold by pure charm", 2],
            ["Carry your market", 0],
          ] as const
        ).map(([text, n], i) => (
          <At key={text} at={0.8 + i * 3} how="right">
            <Card x={352} y={70 + i * 92} lines={[text]} size={30} />
            {n ? <Points x={592} y={70 + i * 92} n={n} /> : <No x={592} y={70 + i * 92} />}
          </At>
        ))}
      </Room>
    ),
  },
];

export const familyMeeting: Film = [
  {
    say: "You need at least 3 people. One person is in trouble, and everybody else is the family. The app says what they are accused of.",
    picture: (
      <Room wall={PALE}>
        <Bust
          who="auntie"
          x={96}
          size={0.74}
          mood="flat"
          look={[5, 0]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <Bust
          who="sola"
          x={320}
          mood="worried"
          look={[0, -4]}
          left={[4, 220, 70, 150]}
          right={[196, 220, 130, 150]}
        />
        <Bust who="bayo" x={544} size={0.74} mood="shout" look={[-5, 0]} left={POINT_LEFT} />
        <At at={2.4} how="drop">
          <Card x={320} y={92} lines={["Finishing the meat", "and leaving the stew"]} size={34} />
        </At>
      </Room>
    ),
  },
  {
    say: "If you are in trouble, you get three strange words. All three must be inside your excuse. First, you get 30 seconds to think.",
    picture: (
      <Room wall={AQUA}>
        <Bust who="sola" x={320} mood="worried" look={[0, -5]} />
        {["Wheelbarrow", "Trumpet", "Crocodile"].map((word, i) => (
          <At key={word} at={1.6 + i * 0.9} how="drop">
            <Card
              x={[136, 320, 512][i]!}
              y={[140, 60, 140][i]!}
              lines={[word]}
              size={28}
              fill={INK}
              ink="#fff"
            />
          </At>
        ))}
      </Room>
    ),
  },
  {
    say: "You have 1 minute to talk your way out of it. Make the story as big as you like, but fit the words in.",
    picture: (
      <Room wall={PALE}>
        <Lively>
          <Bust
            who="sola"
            x={150}
            mood="shout"
            look={[5, 0]}
            left={RAISED_LEFT}
            right={POINT_RIGHT}
          />
        </Lively>
        <Bust
          who="auntie"
          x={530}
          mood="smug"
          look={[-5, 0]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <Clock x={546} y={104} time="1:00" seconds={8} />
        <At at={0.8} until={4.2}>
          <Card
            x={220}
            y={100}
            lines={["A crocodile came", "with a trumpet!"]}
            size={30}
            to={[154, 210]}
          />
        </At>
        <At at={4.4}>
          <Card
            x={220}
            y={100}
            lines={["It took the meat", "in a wheelbarrow!"]}
            size={30}
            to={[154, 210]}
          />
        </At>
      </Room>
    ),
  },
  {
    say: "Family, listen well. Tick each word on the screen when you hear it, so that nobody can cheat.",
    picture: (
      <Room wall={AQUA}>
        <Bust who="auntie" x={130} mood="smug" look={[5, -2]} right={POINT_RIGHT} />
        {["Wheelbarrow", "Trumpet", "Crocodile"].map((word, i) => (
          <g key={word}>
            <rect x="290" y={40 + i * 84} width="300" height="66" rx="20" fill="#fff" />
            <Words x={456} y={73 + i * 84} lines={[word]} size={30} />
            <circle cx="326" cy={73 + i * 84} r="21" fill="none" stroke={INK} strokeWidth="4" />
          </g>
        ))}
        <At at={2.6}>
          <Yes x={326} y={157} />
        </At>
        <At at={4.2}>
          <Yes x={326} y={73} />
        </At>
        <At at={5.8}>
          <Yes x={326} y={241} />
        </At>
      </Room>
    ),
  },
  {
    say: "Then the family votes. Raise your hand if you think they are guilty. If it is half and half, let them go.",
    picture: (
      <Room wall={PALE}>
        <Bust who="auntie" x={104} mood="flat" look={[5, 0]} right={RAISED} />
        <Bust
          who="sola"
          x={320}
          mood="worried"
          look={[0, -5]}
          left={[14, 230, 92, 200]}
          right={[186, 230, 108, 200]}
        />
        <Bust
          who="bayo"
          x={536}
          mood="laugh"
          look={[-5, 0]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <At at={1.4} how="drop">
          <Card x={320} y={88} lines={["Guilty?"]} size={54} />
        </At>
      </Room>
    ),
  },
  {
    say: "Not guilty is worth 2 points. Using all three words is worth 1 more, even if they find you guilty.",
    picture: (
      <Room wall={AQUA}>
        <Lively>
          <Bust who="sola" x={130} mood="laugh" look={[4, -3]} left={RAISED_LEFT} />
        </Lively>
        <At at={0.6} how="right">
          <Card x={368} y={90} lines={["Not guilty"]} size={36} />
          <Points x={592} y={90} n={2} />
        </At>
        <At at={3.4} how="right">
          <Card x={368} y={190} lines={["All three words"]} size={36} />
          <Points x={592} y={190} n={1} />
        </At>
      </Room>
    ),
  },
  {
    say: "After that, the next person is in trouble with a new offence and new words. Points are added when everybody has had a turn.",
    picture: (
      <Room wall={PALE}>
        <Bust who="sola" x={110} mood="laugh" look={[5, 0]} right={POINT_RIGHT} />
        <Bust
          who="bayo"
          x={340}
          mood="worried"
          look={[0, -5]}
          left={[4, 220, 70, 150]}
          right={[196, 220, 130, 150]}
        />
        <Bust
          who="auntie"
          x={550}
          mood="smug"
          look={[-5, 0]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <At at={0.8} how="drop">
          <Card x={340} y={92} lines={["Eating the cake before", "the birthday song"]} size={32} />
        </At>
      </Room>
    ),
  },
];

export const sayItLike: Film = [
  {
    say: "You need at least 3 people. One person performs, and everybody else guesses. Everybody gets a turn to perform.",
    picture: (
      <Room wall={AQUA}>
        <Bust who="tolu" x={104} mood="smile" look={[5, 0]} />
        <Bust who="chidinma" x={320} mood="shout" left={[2, 190, 44, 132]} right={FOLDED_RIGHT} />
        <g transform="translate(240 234) scale(.8)">
          <Microphone x={50} y={106} />
        </g>
        <Bust who="bayo" x={536} mood="laugh" look={[-5, 0]} />
        <At at={2} how="drop">
          <Card x={320} y={104} lines={["Who am I?"]} size={42} to={[320, 210]} />
        </At>
      </Room>
    ),
  },
  {
    say: "On your turn, take the phone and look at your secret character. Here, it is a danfo conductor. Nobody else should see it.",
    picture: (
      <Room wall={PALE}>
        <Bust who="chidinma" x={170} mood="laugh" look={[5, -2]} right={[210, 210, 236, 170]} />
        <At at={0.4} how="right">
          <Phone x={440} y={184} size={1.6}>
            <Words x={0} y={-50} lines={["Say it like"]} size={22} />
            <Words x={0} y={22} lines={["a danfo", "conductor"]} size={27} />
          </Phone>
        </At>
      </Room>
    ),
  },
  {
    say: "Then everybody sees one normal sentence, and six choices for who you could be.",
    picture: (
      <Room wall={AQUA}>
        <At at={0.4} how="drop">
          <Card x={320} y={56} lines={["There is no more rice."]} size={36} fill={INK} ink="#fff" />
        </At>
        {["Landlord", "Conductor", "Trader", "Auntie", "Mechanic", "Bouncer"].map((name, i) => (
          <At key={name} at={3 + i * 0.35}>
            <Card x={[118, 320, 522][i % 3]!} y={i < 3 ? 136 : 200} lines={[name]} size={27} />
          </At>
        ))}
        <Bust who="tolu" x={170} size={0.62} mood="smile" look={[2, -5]} />
        <Bust who="bayo" x={470} size={0.62} mood="flat" look={[-2, -5]} />
      </Room>
    ),
  },
  {
    say: "Say only that sentence, as often as you like. Change your voice, your face and your body until you sound like the character.",
    picture: (
      <Room wall={PALE}>
        <Lively>
          <Bust who="chidinma" x={320} size={0.92} mood="shout" left={RAISED_LEFT} right={RAISED} />
        </Lively>
        <At at={0.8}>
          <Card x={140} y={90} lines={["There is no", "more rice!"]} size={30} to={[276, 236]} />
        </At>
        <At at={3.6}>
          <Card x={500} y={90} lines={["THERE IS NO", "MORE RICE!"]} size={28} to={[366, 236]} />
        </At>
      </Room>
    ),
  },
  {
    say: "Everybody else shouts the answer. You have 45 seconds, and the first correct person wins it.",
    picture: (
      <Room wall={AQUA}>
        <Lively>
          <Bust who="tolu" x={110} mood="shout" look={[5, 0]} left={RAISED_LEFT} />
        </Lively>
        <Lively delay={0.3}>
          <Bust who="bayo" x={530} mood="shout" look={[-5, 0]} right={RAISED} />
        </Lively>
        <Bust who="chidinma" x={320} size={0.74} mood="laugh" />
        <Clock x={320} y={90} time="0:45" seconds={8} />
        <At at={1}>
          <Card x={120} y={110} lines={["Landlord!"]} size={32} to={[110, 214]} />
        </At>
        <At at={3.4}>
          <Card x={520} y={110} lines={["Conductor!"]} size={32} to={[530, 214]} />
          <Yes x={520} y={62} />
        </At>
      </Room>
    ),
  },
  {
    say: "If somebody is right, tap their name. They get 1 point, and so do you for performing well. If nobody gets it, nobody scores.",
    picture: (
      <Room wall={PALE}>
        <Lively>
          <Bust who="chidinma" x={200} size={0.86} mood="laugh" right={RAISED} />
        </Lively>
        <Lively delay={0.25}>
          <Bust who="bayo" x={440} size={0.86} mood="laugh" left={RAISED_LEFT} />
        </Lively>
        <At at={0.8} how="drop">
          <Tap x={320} y={66} label="Bayo got it!" size={36} />
        </At>
        <At at={2.6}>
          <Points x={440} y={156} n={1} />
        </At>
        <At at={4.6}>
          <Points x={196} y={156} n={1} />
        </At>
      </Room>
    ),
  },
];
