import {
  At,
  Bust,
  Card,
  Clock,
  CORAL,
  Finger,
  FOLDED_LEFT,
  FOLDED_RIGHT,
  LILAC,
  Lively,
  No,
  PALE,
  Phone,
  POINT_LEFT,
  POINT_RIGHT,
  Points,
  RAISED,
  Room,
  Tap,
  Words,
  Yes,
  type Film,
} from "../kit";

export const impostor: Film = [
  {
    say: "Sit close together with one phone. You need at least 3 people. The app picks a secret word, and secretly makes one of you the impostor.",
    picture: (
      <Room wall={PALE}>
        <Bust who="tolu" x={92} size={0.72} look={[4, -3]} />
        <Bust who="bayo" x={244} size={0.72} look={[3, -4]} />
        <Bust who="chidinma" x={396} size={0.72} look={[-3, -4]} />
        <Bust who="sola" x={548} size={0.72} look={[-4, -3]} />
        <At at={0.4} how="drop">
          <Card x={320} y={70} lines={["The secret word"]} size={34} />
        </At>
        {[92, 244, 396, 548].map((x, i) => (
          <At key={x} at={3.5 + i * 0.5}>
            <Card x={x} y={190} lines={["Me?"]} size={26} to={[x, 246]} />
          </At>
        ))}
      </Room>
    ),
  },
  {
    say: "Pass the phone round. On your turn, hold the button to see your role. Everybody else must look away.",
    picture: (
      <Room wall={LILAC}>
        <Bust who="sola" x={96} mood="flat" look={[-6, -2]} />
        <Bust
          who="auntie"
          x={250}
          mood="smug"
          look={[-6, 0]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <At at={0.3} how="right">
          <Phone x={480} y={196} size={1.55}>
            <Words x={0} y={-52} lines={["Tolu"]} size={26} />
            <Tap x={0} y={34} label="Hold" size={24} />
          </Phone>
          <Finger x={480} y={252} />
        </At>
        <At at={2.6}>
          <Card x={172} y={104} lines={["We are not", "looking!"]} size={30} to={[120, 214]} />
        </At>
      </Room>
    ),
  },
  {
    say: "Most people see the word. Here, it is jollof rice. The impostor only sees the category, which is food.",
    picture: (
      <Room wall={PALE}>
        <Bust
          who="auntie"
          x={92}
          mood="smug"
          look={[5, -2]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <Bust who="chidinma" x={548} mood="worried" look={[-5, -2]} left={[14, 230, 82, 150]} />
        <At at={0.4} how="left">
          <Phone x={232} y={118} size={1}>
            <Words x={0} y={-50} lines={["The word is"]} size={22} />
            <Words x={0} y={14} lines={["Jollof", "rice"]} size={36} />
          </Phone>
        </At>
        <At at={4} how="right">
          <Phone x={408} y={118} size={1}>
            <Words x={0} y={-36} lines={["You are the", "impostor"]} size={24} />
            <Words x={0} y={44} lines={["Food"]} size={34} />
          </Phone>
        </At>
      </Room>
    ),
  },
  {
    say: "Now go round the room. Everybody gives one clue about the word. Use one word if you can. The impostor has to pretend.",
    picture: (
      <Room wall={LILAC}>
        <Bust who="tolu" x={92} size={0.72} mood="smile" />
        <Bust who="bayo" x={244} size={0.72} mood="laugh" />
        <Bust who="chidinma" x={396} size={0.72} mood="worried" look={[-5, 0]} />
        <Bust who="auntie" x={548} size={0.72} mood="smug" look={[-5, 0]} />
        <At at={1.6}>
          <Card x={104} y={176} lines={["Smoke"]} to={[92, 240]} />
        </At>
        <At at={3}>
          <Card x={244} y={100} lines={["Party"]} to={[244, 228]} />
        </At>
        <At at={6.4}>
          <Card x={400} y={176} lines={["Er... spoon?"]} to={[396, 240]} />
        </At>
        <At at={4.4}>
          <Card x={536} y={90} lines={["Tomato"]} to={[548, 218]} />
        </At>
      </Room>
    ),
  },
  {
    say: "Choose your clue well. If it is too obvious, the impostor will know the word. If it is too strange, everybody will suspect you.",
    picture: (
      <Room wall={PALE}>
        <Bust
          who="sola"
          x={320}
          mood="smug"
          look={[0, -5]}
          left={[4, 220, 70, 150]}
          right={FOLDED_RIGHT}
        />
        <At at={1.6}>
          <Card x={118} y={92} lines={["Rice"]} size={34} />
          <No x={118} y={144} />
        </At>
        <At at={1.8}>
          <Words x={118} y={190} lines={["Too obvious"]} size={26} />
        </At>
        <At at={5}>
          <Card x={522} y={92} lines={["Tuesday"]} size={34} />
          <No x={522} y={144} />
        </At>
        <At at={5.2}>
          <Words x={522} y={190} lines={["Too strange"]} size={26} />
        </At>
        <At at={7.6}>
          <Card x={320} y={92} lines={["Smoke"]} size={34} />
          <Yes x={320} y={144} />
        </At>
      </Room>
    ),
  },
  {
    say: "After the clues, argue it out for 3 minutes. Who sounded like they were guessing? Defend yourself, even if you are the impostor.",
    picture: (
      <Room wall={LILAC}>
        <Lively>
          <Bust who="bayo" x={120} mood="shout" look={[5, 0]} right={POINT_RIGHT} />
        </Lively>
        <Bust
          who="chidinma"
          x={330}
          mood="worried"
          look={[-5, 0]}
          left={[4, 220, 70, 180]}
          right={[196, 220, 130, 180]}
        />
        <Lively delay={0.3}>
          <Bust who="tolu" x={530} mood="shout" look={[-5, 0]} left={POINT_LEFT} />
        </Lively>
        <Clock x={320} y={86} time="3:00" seconds={9} />
        <At at={2}>
          <Card x={128} y={120} lines={["Spoon? Really?"]} size={26} to={[120, 216]} />
        </At>
        <At at={5}>
          <Card x={526} y={120} lines={["Explain", "yourself!"]} size={26} to={[530, 220]} />
        </At>
      </Room>
    ),
  },
  {
    say: "Count to three, and everybody points at one person. Tap the person with the most votes. If two people tie, vote once more.",
    picture: (
      <Room wall={PALE}>
        <Bust who="bayo" x={104} mood="smug" look={[6, 0]} right={POINT_RIGHT} />
        <Bust
          who="chidinma"
          x={320}
          mood="worried"
          look={[0, -4]}
          left={RAISED.map((n, i) => (i % 2 ? n : 200 - n)) as [number, number, number, number]}
          right={RAISED}
        />
        <Bust who="auntie" x={536} mood="smug" look={[-6, 0]} left={POINT_LEFT} />
        <At at={0.3} until={1}>
          <Words x={320} y={110} lines={["1"]} size={110} />
        </At>
        <At at={1.1} until={1.8}>
          <Words x={320} y={110} lines={["2"]} size={110} />
        </At>
        <At at={1.9} until={2.6}>
          <Words x={320} y={110} lines={["3"]} size={110} />
        </At>
        <At at={3}>
          <Card x={320} y={104} lines={["It's not me!"]} size={36} to={[320, 214]} />
        </At>
      </Room>
    ),
  },
  {
    say: "If you catch the impostor, everybody else gets 1 point. The impostor gets one last chance. If they guess the word, they get 1 point too.",
    picture: (
      <Room wall={LILAC}>
        <Bust who="tolu" x={92} size={0.72} mood="laugh" right={RAISED} />
        <Bust who="bayo" x={244} size={0.72} mood="laugh" left={[-6, 130, 14, 40]} />
        <Bust who="auntie" x={396} size={0.72} mood="laugh" />
        <Bust who="chidinma" x={548} size={0.72} mood="flat" look={[-4, 2]} />
        <At at={1.2}>
          <Points x={70} y={190} n={1} />
        </At>
        <At at={1.5}>
          <Points x={258} y={170} n={1} />
        </At>
        <At at={1.8}>
          <Points x={396} y={180} n={1} />
        </At>
        <At at={5.6}>
          <Card x={500} y={66} lines={["Jollof rice?"]} size={32} to={[540, 236]} />
        </At>
        <At at={8}>
          <Points x={596} y={166} n={1} />
        </At>
      </Room>
    ),
  },
  {
    say: "If you accuse the wrong person, the impostor escapes with 2 points. Then play again with a new word and a new impostor.",
    picture: (
      <Room wall={CORAL}>
        <Bust who="bayo" x={104} mood="worried" look={[6, 0]} />
        <Lively>
          <Bust
            who="chidinma"
            x={320}
            size={0.9}
            mood="laugh"
            left={[-6, 130, 14, 40]}
            right={RAISED}
          />
        </Lively>
        <Bust
          who="auntie"
          x={536}
          mood="flat"
          look={[-6, 0]}
          left={FOLDED_LEFT}
          right={FOLDED_RIGHT}
        />
        <At at={0.4} how="drop">
          <Card x={320} y={70} lines={["It was me!"]} size={40} to={[320, 190]} />
        </At>
        <At at={2.8}>
          <Points x={514} y={70} n={2} />
        </At>
      </Room>
    ),
  },
];
