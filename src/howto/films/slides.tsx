import type { ReactNode } from "react";
import { GoatHead } from "@/components/art/Goat";
import {
  AQUA,
  At,
  Bust,
  Card,
  Clock,
  CORAL,
  Finger,
  FOLDED_LEFT,
  FOLDED_RIGHT,
  INK,
  LILAC,
  Lively,
  PALE,
  PLUM,
  POINT_RIGHT,
  Points,
  RAISED,
  RAISED_LEFT,
  Room,
  SUN,
  Tap,
  Tv,
  Words,
  type Film,
} from "../kit";

/** One slide, drawn on a 340 x 210 screen. */
const Slide = ({ color, children }: { color: string; children: ReactNode }) => (
  <g>
    <rect width="340" height="210" rx="8" fill={color} />
    {children}
  </g>
);

const goat = (
  <Slide color={AQUA}>
    <g transform="translate(20 22)">
      <GoatHead tie />
    </g>
    <Words x={248} y={105} lines={["Our", "manager"]} size={32} />
  </Slide>
);
const chart = (title: string, labels: [string, string]) => (
  <Slide color="#fff">
    <circle cx="86" cy="112" r="66" fill={CORAL} />
    <path d="M86 112V46a66 66 0 0 1 20 129Z" fill={PLUM} />
    <Words x={246} y={44} lines={[title]} size={26} />
    <rect x="172" y="84" width="24" height="24" rx="6" fill={CORAL} />
    <rect x="172" y="136" width="24" height="24" rx="6" fill={PLUM} />
    <Words x={264} y={96} lines={[labels[0]]} size={24} />
    <Words x={264} y={148} lines={[labels[1]]} size={24} />
  </Slide>
);
const figure = (big: string, lines: string[], color: string) => (
  <Slide color={color}>
    <Words x={170} y={68} lines={[big]} size={88} />
    <Words x={170} y={158} lines={lines} size={26} />
  </Slide>
);
const words = (lines: string[], color: string, ink = INK) => (
  <Slide color={color}>
    <Words x={170} y={105} lines={lines} size={34} fill={ink} />
  </Slide>
);
const hidden = (
  <Slide color={INK}>
    <Words x={170} y={105} lines={["No peeping"]} size={38} fill="#fff" />
  </Slide>
);

type Deck = {
  topic: string[];
  swapped: string[];
  slides: ReactNode[];
  talk: string[];
  meaning: Film[number];
};

/** Both slide games are played the same way. Only the slides, and what to do with them, differ. */
const film = ({ topic, swapped, slides, talk, meaning }: Deck): Film => [
  {
    say: "You need at least 3 people. Use a laptop or a TV if you can, so that everybody sees the slides. The app picks who presents first.",
    picture: (
      <Room wall={PALE}>
        <Tv x={150} y={36} w={340} h={170}>
          <Words x={170} y={32} lines={["Running order"]} size={28} />
          {["1  Bayo", "2  Tolu", "3  Sola"].map((name, i) => (
            <At key={name} at={2 + i * 0.6} how="rise">
              <Words x={170} y={74 + i * 36} lines={[name]} size={27} />
            </At>
          ))}
        </Tv>
        <Bust who="bayo" x={96} size={0.72} mood="worried" look={[3, -5]} />
        <Bust who="tolu" x={320} size={0.62} mood="laugh" look={[0, -5]} />
        <Bust who="sola" x={544} size={0.72} mood="smile" look={[-3, -5]} />
      </Room>
    ),
  },
  {
    say: "On your turn, you get a ridiculous topic. If you don't like it, you can swap it, but only one time.",
    picture: (
      <Room wall={LILAC}>
        <Bust who="bayo" x={120} mood="worried" look={[5, -4]} left={[4, 220, 70, 150]} />
        <At at={0.4} until={6}>
          <Card x={390} y={104} lines={swapped} size={30} />
        </At>
        <At at={6.2}>
          <Card x={390} y={104} lines={topic} size={30} />
        </At>
        <Tap x={400} y={250} label="Swap it" size={30} light />
        <At at={4.6} how="rise">
          <Finger x={400} y={262} skin="#6d3d2b" />
        </At>
      </Room>
    ),
  },
  {
    say: "You have 1 minute to prepare what you will say. The slides stay hidden, even from you.",
    picture: (
      <Room wall={PALE}>
        <Tv x={270} y={40} w={340} h={210}>
          {hidden}
        </Tv>
        <Bust who="bayo" x={130} mood="flat" look={[-4, -5]} left={[4, 220, 74, 150]} />
        <Clock x={130} y={104} time="1:00" seconds={8} />
      </Room>
    ),
  },
  {
    say: "Now stand up and present. You will see five slides for the first time, together with everybody else. Tap the slide to move on.",
    picture: (
      <Room wall={LILAC}>
        <Tv x={262} y={40} w={340} h={210}>
          {slides.map((slide, i) => (
            <At key={i} at={i * 2} how="fade">
              {slide}
            </At>
          ))}
        </Tv>
        <Lively>
          <Bust who="bayo" x={120} mood="shout" look={[5, -2]} right={POINT_RIGHT} />
        </Lively>
        <At at={1}>
          <Card x={120} y={110} lines={talk} size={26} to={[120, 216]} />
        </At>
      </Room>
    ),
  },
  meaning,
  {
    say: "You have 2 minutes for all five slides. When the time is up, you stop, and everybody claps for you.",
    picture: (
      <Room wall={PALE}>
        <Bust who="bayo" x={320} size={0.9} mood="laugh" left={RAISED_LEFT} right={RAISED} />
        <Lively>
          <Bust
            who="tolu"
            x={104}
            mood="laugh"
            look={[5, 0]}
            left={[10, 240, 90, 200]}
            right={[190, 240, 112, 200]}
          />
        </Lively>
        <Lively delay={0.2}>
          <Bust
            who="sola"
            x={536}
            mood="laugh"
            look={[-5, 0]}
            left={[10, 240, 90, 200]}
            right={[190, 240, 112, 200]}
          />
        </Lively>
        <At at={0} until={5.2}>
          <Clock x={320} y={88} time="2:00" seconds={5} />
        </At>
        <At at={5.4}>
          <Card x={320} y={88} lines={["Time up!"]} size={44} />
        </At>
      </Room>
    ),
  },
  {
    say: "When everybody has presented, vote by raising hands for three winners: the funniest, the most convincing and the most unhinged. Nobody votes for themselves.",
    picture: (
      <Room wall={LILAC}>
        <Bust who="tolu" x={110} mood="laugh" right={RAISED} />
        <Bust who="auntie" x={320} mood="smug" left={FOLDED_LEFT} right={FOLDED_RIGHT} />
        <Bust who="sola" x={530} mood="smile" left={RAISED_LEFT} />
        {["Funniest", "Most convincing", "Most unhinged"].map((name, i) => (
          <At key={name} at={3.4 + i} how="drop">
            <Card x={320} y={38 + i * 68} lines={[name]} size={30} />
          </At>
        ))}
      </Room>
    ),
  },
  {
    say: "Each win is worth 2 points, so one person can take 6 points home. If people tie, they get 1 point each.",
    picture: (
      <Room wall={PALE}>
        <Lively>
          <Bust who="bayo" x={320} size={0.92} mood="laugh" left={RAISED_LEFT} right={RAISED} />
        </Lively>
        <Bust who="tolu" x={90} size={0.72} mood="flat" look={[5, 0]} />
        <Bust who="sola" x={550} size={0.72} mood="smile" look={[-5, 0]} />
        <At at={0.6}>
          <Points x={200} y={110} n={2} />
        </At>
        <At at={1.2}>
          <Points x={320} y={76} n={2} />
        </At>
        <At at={1.8}>
          <Points x={440} y={110} n={2} />
        </At>
      </Room>
    ),
  },
];

export const powerpoint = film({
  swapped: ["Signs that your friend", "is only here", "for the food"],
  topic: ["Why my friend should", "never be allowed to", "manage a country"],
  talk: ["As you can", "all see..."],
  slides: [
    words(["This will", "shock you"], PLUM, "#fff"),
    goat,
    chart("Our budget", ["Vibes", "Meat pie"]),
    figure("93%", ["of people", "said 'ah ah'"], SUN),
    words(["Give me", "the money"], CORAL),
  ],
  meaning: {
    say: "The slides have nothing to do with your topic. That is the game. Connect them with a straight face, like you made them yourself.",
    picture: (
      <Room wall={CORAL}>
        <Tv x={262} y={40} w={340} h={210}>
          {goat}
        </Tv>
        <Bust
          who="bayo"
          x={120}
          mood="smug"
          look={[5, -2]}
          left={FOLDED_LEFT}
          right={[200, 210, 212, 150]}
        />
        <At at={2.6}>
          <Card
            x={130}
            y={104}
            lines={["This goat was", "his minister!"]}
            size={26}
            to={[124, 216]}
          />
        </At>
      </Room>
    ),
  },
});

export const makeSense = film({
  swapped: ["'I'm on my way'", "and other works", "of fiction"],
  topic: ["Why party jollof", "always beats", "home jollof"],
  talk: ["The evidence", "is clear."],
  slides: [
    words(["Same rice.", "Same pepper.", "Different destiny."], PLUM, "#fff"),
    chart("Party jollof", ["Smoke", "Rice"]),
    words(["Home: 'No meat?'", "Party: 'Pack some!'"], AQUA),
    figure("3", ["plates before you ask", "whose party it is"], SUN),
    words(["Ban the", "gas cooker"], CORAL),
  ],
  meaning: {
    say: "The slides were made for your topic, so there is no excuse. Explain each one and prove your point, like an expert on television.",
    picture: (
      <Room wall={AQUA}>
        <Tv x={262} y={40} w={340} h={210}>
          {chart("Party jollof", ["Smoke", "Rice"])}
        </Tv>
        <Bust
          who="bayo"
          x={120}
          mood="smug"
          look={[5, -2]}
          left={FOLDED_LEFT}
          right={POINT_RIGHT}
        />
        <At at={2.4}>
          <Card x={130} y={104} lines={["Smoke is the", "main spice."]} size={26} to={[124, 216]} />
        </At>
      </Room>
    ),
  },
});
