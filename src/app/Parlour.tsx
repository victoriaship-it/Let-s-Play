"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/Button";
import { GoatHead } from "@/components/art/Goat";
import { Eyes, Person, type Mood, type Who } from "@/components/art/Person";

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

function Malt({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 440)`}>
      <path d="M8 0h12v16q8 6 8 18v38H0V34q0-12 8-18Z" fill="#6b3f22" />
      <path d="M0 38h28v20H0Z" fill="#ffcb52" />
      <path d="M7-5h14v8H7Z" fill="#ff9470" />
    </g>
  );
}

function Room({ dark }: { dark: boolean }) {
  const seen = `transition-opacity duration-500 ${dark ? "opacity-100" : "opacity-0"}`;
  return (
    <svg
      viewBox="0 0 1600 560"
      preserveAspectRatio="xMidYMax slice"
      role="img"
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

      {/* Window, with the goat outside */}
      <g transform="translate(190 70)">
        <path d="M0 0h230v240H0Z" fill="#fff" />
        <path d="M14 14h202v212H14Z" fill="#58cdcb" />
        <circle cx="176" cy="54" r="24" fill="#ffcb52" />
        <path d="M14 150q50-34 100-6t102-16v98H14Z" fill="#38b3b1" />
        <clipPath id="window">
          <path d="M14 14h202v212H14Z" />
        </clipPath>
        <g clipPath="url(#window)">
          <g transform="translate(38 70)">
            <g className="peek">
              <GoatHead />
            </g>
          </g>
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
        <Person
          who="bayo"
          mood="shout"
          look={[-4, 0]}
          legs
          left={[10, 150, 4, 98]}
          right={[190, 236, 206, 176]}
        />
        <path d="M206 176 258 130" {...line} stroke="#6b3f22" strokeWidth="7" />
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
            <Person
              who={who}
              mood={mood}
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
                  <path d="M78 196h44q6 0 6 6v68q0 6-6 6H78q-6 0-6-6v-68q0-6 6-6Z" fill="#2c2a4a" />
                ) : null
              }
            />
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
        {SOFA.map(({ who, x }) => (
          <g key={who} transform={`translate(${x + 80} ${SEAT_Y})`}>
            <Eyes look={[0, 3]} />
          </g>
        ))}
        <g transform="translate(1062 78)">
          <Eyes look={[-3, 0]} />
        </g>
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
    </svg>
  );
}

/** The first screen. The visitor can take the light, as NEPA would, and the games carry on. */
export function Parlour() {
  const [dark, setDark] = useState(false);
  return (
    <section data-light={dark ? "off" : "on"} className={dark ? "text-white" : ""}>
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
              variant={dark ? "onDark" : "primary"}
              className="min-h-14 px-2 whitespace-nowrap sm:px-7 sm:text-lg"
            >
              Start playing
            </ButtonLink>
            <Button
              variant="secondary"
              aria-pressed={dark}
              onClick={() => setDark(!dark)}
              className="min-h-14 px-2 whitespace-nowrap sm:px-6 sm:text-lg"
            >
              {dark ? "Up NEPA!" : "Take the light"}
            </Button>
          </div>
        </div>
      </div>
      <Room dark={dark} />
    </section>
  );
}
