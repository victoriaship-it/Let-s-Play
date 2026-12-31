"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { playSound } from "@/core/sound";
import { Button, ButtonLink } from "@/components/Button";
import { GoatHead } from "@/components/art/Goat";
import { Eyes, Person, type Mood, type Who } from "@/components/art/Person";
import { HolidayHat, WallDecorations } from "./Decorations";
import { useToday, type Today } from "./today";

const line = {
  fill: "none",
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Where the people on the sofa sit, so their eyes can be drawn again when the light goes. */
const SOFA: { who: Who; x: number; mood: Mood; look: [number, number] }[] = [
  { who: "auntie", x: 478, mood: "smug", look: [4, 0] },
  { who: "tolu", x: 622, mood: "laugh", look: [4, 0] },
  { who: "chidinma", x: 766, mood: "laugh", look: [4, 0] },
];
const SEAT_Y = 118;

type Guest = "auntie" | "tolu" | "chidinma" | "bayo" | "goat";

/** What each of them says when tapped, one after the other. Then they leave, and come back. */
const GUESTS: Record<
  Guest,
  { name: string; lines: string[]; leaves: string; returns: string; at: [x: number, y: number] }
> = {
  auntie: {
    name: "Auntie",
    lines: [
      "Ah ah! Who touched me?",
      "I'm watching this.",
      "Leave my gele alone.",
      "I'll call your mother.",
    ],
    leaves: "I'm going home. Bye!",
    returns: "I came back for my malt.",
    at: [658, 124],
  },
  tolu: {
    name: "Tolu",
    lines: [
      "Hey! I'm winning here.",
      "Stop, I'm ticklish.",
      "Press the game, not me.",
      "Last warning o.",
    ],
    leaves: "That's it. I'm out.",
    returns: "Okay, I forgive you.",
    at: [802, 124],
  },
  chidinma: {
    name: "Chidinma",
    lines: ["What is it?", "Not the glasses!", "Am I a button?", "I'm telling Auntie."],
    leaves: "Let me go and buy suya.",
    returns: "I finished the suya.",
    at: [946, 124],
  },
  bayo: {
    name: "Bayo",
    lines: ["Hold your questions.", "Next slide, please.", "Who invited you?", "Security!"],
    leaves: "This meeting is over.",
    returns: "As I was saying...",
    at: [1162, 92],
  },
  goat: {
    name: "the goat",
    lines: ["Meh.", "Meh!", "MEH.", "Meeeeeh!"],
    leaves: "...",
    returns: "Meh?",
    at: [300, 130],
  },
};
const MOODS: Mood[] = ["shout", "worried", "flat", "shout"];
const AWAY_MS = 6000;
const SPEECH_MS = 2600;
/** Left alone for this long, they forget how often you tapped them. */
const FORGET_MS = 9000;

type Speech = { guest: Guest; text: string; count: number };

/** Tapping people in the room. Too much of it, and they walk out for a while. */
function useGuests() {
  const [pokes, setPokes] = useState<Partial<Record<Guest, number>>>({});
  const [away, setAway] = useState<Partial<Record<Guest, boolean>>>({});
  const [speech, setSpeech] = useState<Speech | null>(null);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const later = (key: string, ms: number, run: () => void) => {
    clearTimeout(timers.current.get(key));
    timers.current.set(key, setTimeout(run, ms));
  };
  const say = (guest: Guest, text: string, ms = SPEECH_MS) => {
    setSpeech((last) => ({ guest, text, count: (last?.count ?? 0) + 1 }));
    later("speech", ms, () => setSpeech(null));
  };

  useEffect(() => {
    const all = timers.current;
    // Nobody would guess that they can be tapped, so somebody asks you not to.
    later("hint", 2500, () => say("tolu", "Please don't tap me.", 4000));
    return () => all.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- only when the room opens
  }, []);

  const poke = (guest: Guest) => {
    if (away[guest]) return;
    playSound(guest === "goat" ? "goat" : "poke");
    clearTimeout(timers.current.get("hint"));
    const { lines, leaves, returns } = GUESTS[guest];
    const count = pokes[guest] ?? 0;
    if (count < lines.length) {
      setPokes({ ...pokes, [guest]: count + 1 });
      say(guest, lines[count]!);
      later(guest, FORGET_MS, () => setPokes((now) => ({ ...now, [guest]: 0 })));
      return;
    }
    say(guest, leaves, 1500);
    setAway({ ...away, [guest]: true });
    later(guest, AWAY_MS, () => {
      setAway((now) => ({ ...now, [guest]: false }));
      setPokes((now) => ({ ...now, [guest]: 0 }));
      later(`${guest}-back`, 1300, () => say(guest, returns));
    });
  };

  return {
    speech,
    poke,
    isAway: (guest: Guest) => away[guest] ?? false,
    pokesOf: (guest: Guest) => pokes[guest] ?? 0,
    /** Annoyed while they talk, and otherwise back to normal. */
    moodOf: (guest: Guest, usual: Mood): Mood => {
      if (away[guest]) return "flat";
      const count = pokes[guest] ?? 0;
      return count > 0 && speech?.guest === guest ? MOODS[count - 1]! : usual;
    },
  };
}
type Guests = ReturnType<typeof useGuests>;

/** Somebody you can tap. `exit` is how far they go when they have had enough. */
function Tappable({
  guest,
  guests,
  exit,
  children,
}: {
  guest: Guest;
  guests: Guests;
  exit: [x: number, y: number];
  children: ReactNode;
}) {
  const away = guests.isAway(guest);
  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={`Tap ${GUESTS[guest].name}`}
      aria-disabled={away}
      onClick={() => guests.poke(guest)}
      onKeyDown={(event) => {
        if (event.key !== "Enter" && event.key !== " ") return;
        event.preventDefault();
        guests.poke(guest);
      }}
      className="guest cursor-pointer transition-transform duration-[1300ms] ease-in-out"
      style={{ transform: away ? `translate(${exit[0]}px, ${exit[1]}px)` : "translate(0, 0)" }}
    >
      <g key={guests.pokesOf(guest)} className={guests.pokesOf(guest) ? "poked" : undefined}>
        {children}
      </g>
    </g>
  );
}

function Bubble({ speech: { guest, text } }: { speech: Speech }) {
  const [x, y] = GUESTS[guest].at;
  const width = Math.max(90, text.length * 14.5 + 44);
  // On the sofa, the words stay in the part of the room that a phone shows.
  const sofa = x > 600 && x < 1000;
  const middle = sofa ? Math.min(Math.max(x, 562 + width / 2), 1038 - width / 2) : x;
  return (
    <g className="film-pop pointer-events-none">
      <path d={`M${x - 14} ${y - 22}h28l-14 24Z`} fill="#fff" stroke="#2c2a4a" strokeWidth="5" />
      <rect
        x={middle - width / 2}
        y={y - 78}
        width={width}
        height="58"
        rx="24"
        fill="#fff"
        stroke="#2c2a4a"
        strokeWidth="5"
      />
      <path d={`M${x - 12} ${y - 25}h24l-3 5h-18Z`} fill="#fff" />
      <text
        x={middle}
        y={y - 40}
        textAnchor="middle"
        fontSize="27"
        fill="#2c2a4a"
        className="font-display"
      >
        {text}
      </text>
    </g>
  );
}

const STARS = [
  [36, 40],
  [66, 78],
  [92, 34],
  [138, 60],
  [196, 98],
  [150, 104],
  [30, 108],
] as const;

/** What the weather is doing behind the goat. */
function Sky({ night, rain, holiday }: Today) {
  return (
    <>
      <path d="M14 14h202v212H14Z" fill={night ? "#23214a" : rain ? "#8fb4c4" : "#58cdcb"} />
      {night && !rain && STARS.map(([x, y]) => <circle key={x} cx={x} cy={y} r="3" fill="#fff" />)}
      {night ? (
        <path d="M184 32a24 24 0 1 0 14 40 26 26 0 0 1-14-40Z" fill="#fff2d4" />
      ) : (
        <circle cx="176" cy="54" r="24" fill="#ffcb52" />
      )}
      {night && holiday === "new-year" && (
        <g {...line} strokeWidth="5" className="twinkle">
          <path
            d="M60 34v14M60 76v14M32 62h14M74 62h14M40 42l9 9M71 73l9 9M80 42l-9 9M49 73l-9 9"
            stroke="#ff9470"
          />
          <path d="M150 74v10M150 104v10M130 94h10M160 94h10" stroke="#ffcb52" />
        </g>
      )}
      <path
        d="M14 150q50-34 100-6t102-16v98H14Z"
        fill={night ? "#1b5a63" : rain ? "#2f8f8d" : "#38b3b1"}
      />
      {rain && (
        <path
          d="M130 60q-22 0-20-20 4-18 24-14 10-18 32-10 14-6 26 6 22 0 20 20-2 18-22 18Z"
          fill={night ? "#4f518c" : "#fff"}
        />
      )}
    </>
  );
}

const DROPS = Array.from({ length: 22 }, (_, i) => [(i * 47) % 206, (i * 83) % 212] as const);

function Rain() {
  return (
    <g {...line} stroke="#fff" strokeWidth="3" strokeOpacity=".75" className="rain">
      {[-212, 0].flatMap((up) =>
        DROPS.map(([x, y]) => <path key={`${up}${x}`} d={`M${x + 14} ${y + up}l-5 18`} />),
      )}
    </g>
  );
}

/** The goat came prepared. */
const Umbrella = () => (
  <g>
    <path d="M80 60V-6" {...line} stroke="#6b3f22" strokeWidth="6" />
    <path
      d="M10 6Q20-50 80-54q60 4 70 60-18-12-35 0-17-12-35 0-17-12-35 0-17-12-35 0Z"
      fill="#ff9470"
    />
    <path d="M45 6Q50-40 80-54q30 14 35 60-17-12-35 0-17-12-35 0Z" fill="#fff2d4" />
  </g>
);

function Malt({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 440)`}>
      <path d="M8 0h12v16q8 6 8 18v38H0V34q0-12 8-18Z" fill="#6b3f22" />
      <path d="M0 38h28v20H0Z" fill="#ffcb52" />
      <path d="M7-5h14v8H7Z" fill="#ff9470" />
    </g>
  );
}

function Room({ dark, today, guests }: { dark: boolean; today: Today; guests: Guests }) {
  const { night, rain, holiday } = today;
  const seen = `pointer-events-none transition-opacity duration-500 ${dark ? "opacity-100" : "opacity-0"}`;
  return (
    <svg
      viewBox="0 0 1600 560"
      preserveAspectRatio="xMidYMax slice"
      role="group"
      aria-label={
        dark
          ? "The same parlour with the light off. Only eyes, a phone and the television are showing."
          : "A parlour on game night. Three people laugh on a sofa while a man in a cap presents a slide on the television. A goat watches from the window."
      }
      className="block h-[25rem] w-full sm:h-[27rem] lg:aspect-[1600/560] lg:h-auto lg:max-h-[80vh]"
    >
      {/* Floor and rug */}
      <path d="M0 456h1600v104H0Z" fill="#b79cf5" />
      <path d="M0 444h1600v14H0Z" fill="#fff" />
      <ellipse cx="800" cy="522" rx="500" ry="44" fill="#ff9470" />
      <ellipse cx="800" cy="520" rx="436" ry="34" fill="#ffb59c" />

      <WallDecorations {...today} />

      {/* Window, with the goat outside */}
      <g transform="translate(190 70)">
        <path d="M0 0h230v240H0Z" fill="#fff" />
        <Sky {...today} />
        <clipPath id="window">
          <path d="M14 14h202v212H14Z" />
        </clipPath>
        <g clipPath="url(#window)">
          <g transform="translate(38 70)">
            <Tappable guest="goat" guests={guests} exit={[0, 190]}>
              <g
                className={rain ? undefined : "peek"}
                transform={rain ? "translate(0 26)" : undefined}
              >
                {rain && <Umbrella />}
                <GoatHead />
              </g>
            </Tappable>
          </g>
          {rain && <Rain />}
        </g>
        <path
          d="M110 14v212M14 118h20M186 118h30"
          {...line}
          stroke="#fff"
          strokeWidth="9"
          strokeLinecap="butt"
        />
        <path
          d="M-26-14h72q-6 150-52 262-14 4-20-4ZM256-14h-60q10 150 46 262 10 4 14-4Z"
          fill="#6a4fcf"
        />
        <path
          d="M-6-10q0 130-16 240M18-10q-2 120-26 236M238-10q2 130 10 240"
          {...line}
          stroke="#5540b0"
          strokeWidth="6"
        />
        <path d="M-46-22h322" {...line} stroke="#2c2a4a" strokeWidth="10" />
      </g>

      <g transform="translate(1352 120)">
        <circle r="46" fill="#2c2a4a" />
        <circle r="36" fill="#fff" />
        <path d="M0 0v-23M0 0l15 9" {...line} stroke="#2c2a4a" strokeWidth="6" />
      </g>

      {/* Light bulb */}
      {night && <circle cx="800" cy="76" r="62" fill="#ffcb52" fillOpacity=".22" />}
      <path d="M800 0v44" {...line} stroke="#2c2a4a" strokeWidth="5" />
      <path d="M788 42h24v16h-24Z" fill="#2c2a4a" />
      <circle
        cx="800"
        cy="76"
        r="21"
        fill={dark ? "#907ad6" : "#ffcb52"}
        className="transition-[fill] duration-300"
      />

      {/* Television and the man presenting */}
      <g transform="translate(337 67) scale(.85)">
        <path d="M1078 440h220l14 34h-248Z" fill="#6b3f22" />
        <path d="M1062 210h252v196h-252Z" fill="#2c2a4a" />
        <path d="M1076 224h224v168h-224Z" fill="#fff2d4" />
        <path d="M1166 406h44v34h-44Z" fill="#2c2a4a" />
        <g transform="translate(1128 238) scale(.78)">
          <GoatHead tie />
        </g>
      </g>
      <g transform="translate(1062 78)">
        <Tappable guest="bayo" guests={guests} exit={[700, 0]}>
          <Person
            who="bayo"
            mood={guests.moodOf("bayo", "shout")}
            look={[-4, 0]}
            legs
            left={[10, 150, 4, 98]}
            right={[190, 236, 206, 176]}
          />
          <path d="M206 176 258 130" {...line} stroke="#6b3f22" strokeWidth="7" />
        </Tappable>
      </g>

      <g transform="translate(80 0)">
        {/* Sofa */}
        <path
          d="M440 250q0-44 44-44h476q44 0 44 44v210H440Z"
          fill="#6a4fcf"
          transform="translate(0 0)"
        />
        <path d="M614 216v150M830 216v150" {...line} stroke="#5540b0" strokeWidth="7" />
        {SOFA.map(({ who, x, mood, look }, index) => (
          <g key={who} transform={`translate(${x} ${SEAT_Y})`}>
            <Tappable guest={who as Guest} guests={guests} exit={[index === 2 ? 1000 : -1000, 0]}>
              <Person
                who={who}
                legs
                mood={guests.moodOf(who as Guest, mood)}
                look={look}
                left={
                  index === 1
                    ? [10, 226, 78, 232]
                    : index === 2
                      ? [16, 220, 62, 262]
                      : [14, 224, 88, 236]
                }
                right={
                  index === 1
                    ? [190, 226, 122, 232]
                    : index === 2
                      ? [206, 190, 178, 128]
                      : [186, 224, 112, 238]
                }
                held={
                  index === 1 ? (
                    <path
                      d="M78 196h44q6 0 6 6v68q0 6-6 6H78q-6 0-6-6v-68q0-6 6-6Z"
                      fill="#2c2a4a"
                    />
                  ) : null
                }
              />
              {holiday && (index === 2 || (index === 1 && holiday !== "independence")) && (
                <HolidayHat holiday={holiday} />
              )}
            </Tappable>
          </g>
        ))}
        <path d="M470 366h504v66H470Z" fill="#7d63dd" />
        <path
          d="M638 366v66M806 366v66"
          {...line}
          stroke="#5540b0"
          strokeWidth="6"
          strokeLinecap="butt"
        />
        <path
          d="M420 300q0-24 26-24t26 24v164h-52ZM972 300q0-24 26-24t26 24v164h-52Z"
          fill="#5540b0"
        />
        <path d="M470 432h504v32H470Z" fill="#5540b0" />

        {/* Table */}
        <path d="M560 512h320l-14 40h-22l4-22H592l4 22h-22Z" fill="#4a2a17" />
        <ellipse cx="720" cy="510" rx="176" ry="18" fill="#6b3f22" />
        <Malt x={606} />
        <Malt x={800} />
        <path d="M664 474h112q-4 34-30 36h-52q-26-2-30-36Z" fill="#fff" />
        <path d="M672 474q4-18 20-12 8-14 24-6 14-12 26 2 20-6 24 16Z" fill="#f0b430" />
      </g>

      {/* Lights out: the room goes, and only what glows is left */}
      <g className={seen}>
        <path d="M0 0h1600v560H0Z" fill="#17152b" fillOpacity=".93" />
        <g transform="translate(337 67) scale(.85)">
          <path d="M1076 224h224v168h-224Z" fill="#fff2d4" />
          <g transform="translate(1128 238) scale(.78)">
            <GoatHead tie />
          </g>
        </g>
        <path d="M778 316h48v40h-48Z" fill="#dabfff" />
        <path d="M792 324v24l20-12Z" fill="#6a4fcf" />
        {SOFA.filter(({ who }) => !guests.isAway(who as Guest)).map(({ who, x }) => (
          <g key={who} transform={`translate(${x + 80} ${SEAT_Y})`}>
            <Eyes look={[0, 3]} />
          </g>
        ))}
        {!guests.isAway("bayo") && (
          <g transform="translate(1062 78)">
            <Eyes look={[-3, 0]} />
          </g>
        )}
        <g transform="translate(190 70)" clipPath="url(#window)">
          <g transform="translate(38 70)">
            <g className="peek">
              <ellipse cx="65" cy="86" rx="9" ry="9" fill="#fff" />
              <ellipse cx="96" cy="86" rx="9" ry="9" fill="#fff" />
              <path d="M60 87h10M91 87h10" {...line} stroke="#2c2a4a" strokeWidth="6" />
            </g>
          </g>
        </g>
      </g>
      {guests.speech && <Bubble key={guests.speech.count} speech={guests.speech} />}
    </svg>
  );
}

/** The first screen. The visitor can take the light, as NEPA would, and the games carry on. */
export function Parlour() {
  const [dark, setDark] = useState(false);
  const today = useToday();
  const guests = useGuests();
  const deep = dark || today.night;
  return (
    <section
      data-light={dark ? "off" : today.night ? "night" : "on"}
      className={`transition-colors duration-500 ${deep ? "text-white" : ""} ${!dark && today.night ? "bg-[#3b3868]" : ""}`}
    >
      <div className="gutter grid gap-6 pt-10 pb-10 lg:grid-cols-[auto_minmax(0,24rem)] lg:items-end lg:justify-between lg:gap-10 lg:pt-16 lg:pb-14">
        <h1 className="text-[clamp(1.75rem,9.4vw,4rem)] leading-[0.98] whitespace-nowrap lg:text-[clamp(3.25rem,5vw,6rem)]">
          Party games for
          <br /> your loud friends
        </h1>
        <div className="grid gap-6 lg:pb-1">
          <p className="max-w-[40ch] text-lg leading-relaxed lg:min-h-[3lh]" aria-live="polite">
            {dark
              ? "NEPA has taken the light. No problem, the games work without internet too."
              : "Nigerian humour, played on one phone or laptop. Free, with no accounts and no wahala."}
          </p>
          <div className="grid grid-cols-2 gap-3 sm:flex">
            <ButtonLink
              href="/games"
              variant={deep ? "onDark" : "primary"}
              className="min-h-14 px-2 whitespace-nowrap sm:px-7 sm:text-lg"
            >
              Start playing
            </ButtonLink>
            <Button
              variant="secondary"
              aria-pressed={dark}
              onClick={() => {
                playSound("light");
                setDark(!dark);
              }}
              className="min-h-14 px-2 whitespace-nowrap sm:px-6 sm:text-lg"
            >
              {dark ? "Up NEPA!" : "Take the light"}
            </Button>
          </div>
        </div>
      </div>
      <Room dark={dark} today={today} guests={guests} />
      <p aria-live="polite" className="sr-only">
        {guests.speech && `${GUESTS[guests.speech.guest].name}: ${guests.speech.text}`}
      </p>
    </section>
  );
}
