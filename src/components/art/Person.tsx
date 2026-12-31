import type { ReactNode } from "react";

/*
 * The cast. Everybody is drawn from the same flat shapes in a 200 x 420 box: the head is centred
 * on (100, 82), the shoulders are at y 165 and the feet at y 412. Scenes place them with a <g>.
 */
export type Who = "tolu" | "bayo" | "chidinma" | "sola" | "auntie";
export type Mood = "smile" | "laugh" | "shout" | "worried" | "smug" | "flat";
/** Bend point, then hand. The shoulder is fixed. */
export type Arm = readonly [bendX: number, bendY: number, handX: number, handY: number];

const INK = "#2c2a4a";

const CAST: Record<
  Who,
  { skin: string; shade: string; top: string; topShade: string; legs: string; shoe: string }
> = {
  tolu: {
    skin: "#8d5238",
    shade: "#744029",
    top: "#ff9470",
    topShade: "#ef7a54",
    legs: "#4f518c",
    shoe: "#ffffff",
  },
  bayo: {
    skin: "#6d3d2b",
    shade: "#572e1f",
    top: "#ffcb52",
    topShade: "#f0b430",
    legs: "#ffcb52",
    shoe: "#6b3f22",
  },
  chidinma: {
    skin: "#a96a45",
    shade: "#8f5535",
    top: "#58cdcb",
    topShade: "#38b3b1",
    legs: "#2c2a4a",
    shoe: "#ff9470",
  },
  sola: {
    skin: "#5b3325",
    shade: "#472519",
    top: "#ffffff",
    topShade: "#dcd3f2",
    legs: "#2c2a4a",
    shoe: "#58cdcb",
  },
  auntie: {
    skin: "#7d4733",
    shade: "#653625",
    top: "#6a4fcf",
    topShade: "#5540b0",
    legs: "#5540b0",
    shoe: "#ffcb52",
  },
};
/** So that they do not all blink at once. */
const BLINK: Record<Who, number> = {
  tolu: -0.4,
  bayo: -1.7,
  chidinma: -2.9,
  sola: -3.6,
  auntie: -4.4,
};
const HAIR = "#241a2e";

const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** Hair and headwear that sits behind the head. */
const BACK: Record<Who, ReactNode> = {
  tolu: (
    <path
      d="M100 6c17-4 30 4 36 12 14 4 22 16 21 29 9 11 8 26 0 35 0 15-10 26-24 28H67c-14-2-24-13-24-28-8-9-9-24 0-35-1-13 7-25 21-29 6-8 19-16 36-12Z"
      fill={HAIR}
    />
  ),
  bayo: null,
  chidinma: (
    <>
      <circle cx="58" cy="32" r="23" fill={HAIR} />
      <circle cx="142" cy="32" r="23" fill={HAIR} />
      <path
        d="M56 70q-9 40-3 74M66 78q-5 36 0 70M144 70q9 40 3 74M134 78q5 36 0 70"
        {...line}
        stroke={HAIR}
        strokeWidth="9"
      />
      <path
        d="M53 144v1M66 148v1M147 144v1M134 148v1"
        {...line}
        stroke="#ffcb52"
        strokeWidth="11"
      />
    </>
  ),
  sola: null,
  auntie: (
    <>
      <path d="M52 62Q14 34 30 2q30-24 62 2 34-30 72-6 22 34-16 64Z" fill="#ff9470" />
      <path d="M30 2q30-24 62 2L86 58 52 62Q14 34 30 2Z" fill="#ef7a54" />
      <path
        d="M44 6q14 24 30 46M66-4q8 26 16 50M150 0q-20 22-34 46M124-6q-10 26-14 48"
        {...line}
        stroke="#ffcb52"
        strokeWidth="4"
      />
    </>
  ),
};

/** Hair, headwear and glasses in front of the head. */
const FRONT: Record<Who, ReactNode> = {
  tolu: (
    <>
      <path d="M62 70q2-34 38-34t38 34q-14-16-38-16T62 70Z" fill={HAIR} />
      <path d="M58 58q42-26 84 0" {...line} stroke="#58cdcb" strokeWidth="10" />
      <circle cx="60" cy="112" r="8" {...line} stroke="#ffcb52" strokeWidth="4" />
      <circle cx="140" cy="112" r="8" {...line} stroke="#ffcb52" strokeWidth="4" />
    </>
  ),
  bayo: (
    <>
      <path d="M64 92q0 40 36 40t36-40q-4 14-16 14-10-6-20-6t-20 6q-12 0-16-14Z" fill={HAIR} />
      <path d="M59 62 66 20q36-22 78 4 16 6 8 22l-13 18q-40-16-80-2Z" fill="#6a4fcf" />
      <path d="M144 24q16 6 8 22l-13 18-9-3q12-16 14-37Z" fill="#5540b0" />
      <path
        d="M68 52q34-10 66 0"
        {...line}
        stroke="#ffcb52"
        strokeWidth="5"
        strokeDasharray="1 11"
      />
    </>
  ),
  chidinma: (
    <>
      <path d="M61 74q-2-40 39-40t39 40q-10-22-39-24-29 2-39 24Z" fill={HAIR} />
      <path d="M84 38 80 54M100 35v17M116 38l4 16" {...line} stroke="#4a3a5c" strokeWidth="3" />
      <g {...line} stroke="#ffcb52" strokeWidth="5">
        <circle cx="83" cy="82" r="15" />
        <circle cx="117" cy="82" r="15" />
        <path d="M98 80q2-3 4 0" />
      </g>
    </>
  ),
  sola: (
    <>
      <path d="M60 70V30q0-12 12-13l58-5q11 0 11 12v46q-6-16-14-20H76q-10 4-16 20Z" fill={HAIR} />
      <path d="M126 24v20" {...line} stroke="#5b3325" strokeWidth="4" />
    </>
  ),
  auntie: (
    <>
      <path d="M58 68q8-34 42-34t42 34q-20-20-42-20T58 68Z" fill="#ff9470" />
      <path d="M60 60q40-26 80 0" {...line} stroke="#ef7a54" strokeWidth="5" />
      <path d="M61 108v14M139 108v14" {...line} stroke="#ffcb52" strokeWidth="9" />
      <path
        d="M72 146q28 26 56 0"
        {...line}
        stroke="#ff9470"
        strokeWidth="9"
        strokeDasharray="1 11"
      />
    </>
  ),
};

/** Small things on the clothes. */
const DETAIL: Record<Who, ReactNode> = {
  tolu: <path d="M51 206h98M49 232h102M48 258h104" {...line} stroke="#ffd9cb" strokeWidth="8" />,
  bayo: (
    <>
      <path d="M100 142v66M84 142q0 30 16 30t16-30" {...line} stroke="#6a4fcf" strokeWidth="6" />
      <path d="M90 208h20l-10 14Z" fill="#6a4fcf" />
    </>
  ),
  chidinma: (
    <g fill="#d5f6f4">
      {[
        [68, 190],
        [100, 206],
        [132, 190],
        [68, 226],
        [100, 244],
        [132, 226],
        [68, 264],
        [132, 264],
      ].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y! - 8}l8 8-8 8-8-8Z`} />
      ))}
    </g>
  ),
  sola: (
    <>
      <path d="M50 176v104M150 176v104" {...line} stroke="#6a4fcf" strokeWidth="9" />
      <text
        x="100"
        y="246"
        textAnchor="middle"
        fontSize="60"
        fontWeight="800"
        fill="#6a4fcf"
        className="font-display"
      >
        10
      </text>
    </>
  ),
  auntie: (
    <g fill="#ffcb52">
      {[
        [70, 200],
        [100, 188],
        [130, 200],
        [85, 226],
        [115, 226],
        [70, 252],
        [100, 256],
        [130, 252],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="5" />
      ))}
    </g>
  ),
};

const MOUTH: Record<Mood, ReactNode> = {
  smile: <path d="M85 106q15 14 30 0" {...line} stroke={INK} strokeWidth="5" />,
  laugh: (
    <>
      <path d="M81 101h38q-2 24-19 24t-19-24Z" fill={INK} />
      <path d="M85 101h30v6H85Z" fill="#fff" />
      <path d="M90 120q10-8 20 0-4 5-10 5t-10-5Z" fill="#ff9470" />
    </>
  ),
  shout: (
    <>
      <ellipse cx="100" cy="111" rx="13" ry="14" fill={INK} />
      <path d="M90 104q10-6 20 0v2H90Z" fill="#fff" />
      <path d="M91 118q9-7 18 0-9 9-18 0Z" fill="#ff9470" />
    </>
  ),
  worried: <path d="M82 113q6-9 12-2t12 0 12-2" {...line} stroke={INK} strokeWidth="5" />,
  smug: <path d="M88 109q14 6 24-6" {...line} stroke={INK} strokeWidth="5" />,
  flat: <path d="M88 109h24" {...line} stroke={INK} strokeWidth="5" />,
};

const BROWS: Record<Mood, string> = {
  smile: "M74 64q9-6 17-1M109 63q8-5 17 1",
  laugh: "M73 60q9-7 18-1M109 59q9-6 18 1",
  shout: "M74 58l17 7M126 58l-17 7",
  worried: "M74 67l16-8M126 67l-16-8",
  smug: "M74 66h17M109 58q9-6 18 0",
  flat: "M75 64h16M109 64h16",
};

export function Eyes({
  look = [0, 0],
  delay = 0,
}: {
  look?: readonly [number, number];
  delay?: number;
}) {
  return (
    <g className="blink" style={{ animationDelay: `${delay}s` }}>
      <ellipse cx="83" cy="82" rx="9" ry="10" fill="#fff" />
      <ellipse cx="117" cy="82" rx="9" ry="10" fill="#fff" />
      <circle cx={83 + look[0]} cy={82 + look[1]} r="5" fill={INK} />
      <circle cx={117 + look[0]} cy={82 + look[1]} r="5" fill={INK} />
    </g>
  );
}

function ArmShape({ from, arm, who }: { from: readonly [number, number]; arm: Arm; who: Who }) {
  const { skin, top, topShade } = CAST[who];
  const d = `M${from[0]} ${from[1]}Q${arm[0]} ${arm[1]} ${arm[2]} ${arm[3]}`;
  return (
    <g
      {...line}
      className={arm[3] < 100 ? "arm-up" : undefined}
      style={{ transformOrigin: `${from[0]}px ${from[1]}px` }}
    >
      <path d={d} stroke={skin} strokeWidth="21" />
      <path d={d} stroke={topShade} strokeWidth="31" pathLength="100" strokeDasharray="42 200" />
      <path d={d} stroke={top} strokeWidth="26" pathLength="100" strokeDasharray="41 200" />
      <circle cx={arm[2]} cy={arm[3]} r="15" fill={skin} />
    </g>
  );
}

export function Person({
  who,
  mood = "smile",
  look = [0, 0],
  left = [22, 215, 62, 256],
  right = [178, 215, 138, 256],
  legs = false,
  held,
}: {
  who: Who;
  mood?: Mood;
  look?: readonly [number, number];
  left?: Arm;
  right?: Arm;
  legs?: boolean;
  /** Drawn over the body and under the arms, so hands can hold it. */
  held?: ReactNode;
}) {
  const { skin, shade, top, topShade, legs: trousers, shoe } = CAST[who];
  return (
    <g>
      {legs && (
        <>
          <path d="M76 270v122M124 270v122" {...line} stroke={trousers} strokeWidth="38" />
          <path d="M46 412q0-20 24-20h22v20ZM154 412q0-20-24-20h-22v20Z" fill={shoe} />
        </>
      )}
      {BACK[who]}
      <path d="M86 110h28v36q-14 12-28 0Z" fill={shade} />
      <path d="M44 296V182q0-40 42-42 14 12 28 0 42 2 42 42v114q-56 14-112 0Z" fill={top} />
      <path d="M134 143q22 8 22 39v114q-12 3-24 5 8-80 2-158Z" fill={topShade} />
      {DETAIL[who]}
      <circle cx="61" cy="86" r="10" fill={shade} />
      <circle cx="139" cy="86" r="10" fill={shade} />
      <path d="M62 76q0-40 38-40t38 40v14q0 40-38 40T62 90Z" fill={skin} />
      <Eyes look={look} delay={BLINK[who]} />
      {FRONT[who]}
      <path d={BROWS[mood]} {...line} stroke={HAIR} strokeWidth="5" />
      <path d="M95 97q5 4 10 0" {...line} stroke={shade} strokeWidth="5" />
      {who === "bayo" ? <ellipse cx="100" cy="110" rx="19" ry="12" fill={skin} /> : null}
      <g className={`mouth-${mood}`}>{MOUTH[mood]}</g>
      {mood === "worried" && (
        <path d="M150 48q9 13 0 17-9-4 0-17ZM46 60q8 12 0 16-8-4 0-16Z" fill="#58cdcb" />
      )}
      {held}
      <ArmShape from={[56, 172]} arm={left} who={who} />
      <ArmShape from={[144, 172]} arm={right} who={who} />
    </g>
  );
}
