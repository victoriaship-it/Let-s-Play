import type { ReactNode } from "react";
import type { Face, Outfit } from "@/core/types";

/*
 * The cast. Everybody is drawn from the same flat shapes in a 200 x 420 box: the head is centred
 * on (100, 82), the shoulders are at y 165 and the feet at y 412. Scenes place them with a <g>.
 */
export type Who = Face | "auntie";
export type Mood = "smile" | "laugh" | "shout" | "worried" | "smug" | "flat";
/** What the winner wears for the rest of the night. */
export type PartyWear = "crown" | "gele" | "agbada";

/** What each face wears for winning. It has to sit well on their hair or cap. */
export const PARTY_WEAR: Record<Face, PartyWear> = {
  tolu: "gele",
  bayo: "agbada",
  chidinma: "gele",
  sola: "agbada",
  emeka: "crown",
  halima: "crown",
  kunle: "agbada",
  ngozi: "gele",
  musa: "agbada",
  kemi: "gele",
  dayo: "crown",
  mama: "gele",
};

export const OUTFITS: Record<Outfit, { top: string; topShade: string }> = {
  coral: { top: "#ff9470", topShade: "#ef7a54" },
  sun: { top: "#ffcb52", topShade: "#f0b430" },
  aqua: { top: "#58cdcb", topShade: "#38b3b1" },
  plum: { top: "#6a4fcf", topShade: "#5540b0" },
};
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
  emeka: {
    skin: "#6d3d2b",
    shade: "#572e1f",
    top: "#58cdcb",
    topShade: "#38b3b1",
    legs: "#2c2a4a",
    shoe: "#ffffff",
  },
  halima: {
    skin: "#a96a45",
    shade: "#8f5535",
    top: "#ff9470",
    topShade: "#ef7a54",
    legs: "#2c2a4a",
    shoe: "#ffffff",
  },
  kunle: {
    skin: "#7d4733",
    shade: "#653625",
    top: "#6a4fcf",
    topShade: "#5540b0",
    legs: "#2c2a4a",
    shoe: "#ffffff",
  },
  ngozi: {
    skin: "#5b3325",
    shade: "#472519",
    top: "#ff9470",
    topShade: "#ef7a54",
    legs: "#2c2a4a",
    shoe: "#ffffff",
  },
  musa: {
    skin: "#8d5238",
    shade: "#744029",
    top: "#58cdcb",
    topShade: "#38b3b1",
    legs: "#2c2a4a",
    shoe: "#ffffff",
  },
  kemi: {
    skin: "#7d4733",
    shade: "#653625",
    top: "#ffcb52",
    topShade: "#f0b430",
    legs: "#2c2a4a",
    shoe: "#ffffff",
  },
  dayo: {
    skin: "#a96a45",
    shade: "#8f5535",
    top: "#ff9470",
    topShade: "#ef7a54",
    legs: "#2c2a4a",
    shoe: "#ffffff",
  },
  mama: {
    skin: "#8d5238",
    shade: "#744029",
    top: "#6a4fcf",
    topShade: "#5540b0",
    legs: "#2c2a4a",
    shoe: "#ffffff",
  },
};
/** So that they do not all blink at once. */
const BLINK: Record<Who, number> = {
  tolu: -0.4,
  bayo: -1.7,
  chidinma: -2.9,
  sola: -3.6,
  auntie: -4.4,
  emeka: -0.9,
  halima: -2.2,
  kunle: -3.2,
  ngozi: -1.3,
  musa: -4,
  kemi: -2.6,
  dayo: -0.2,
  mama: -4.7,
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
  emeka: (
    <path
      d="M60 50q-18 40-10 92M72 44q-14 50-6 106M140 50q18 40 10 92M128 44q14 50 6 106M58 62q-22 30-20 66M142 62q22 30 20 66"
      {...line}
      stroke={HAIR}
      strokeWidth="13"
    />
  ),
  halima: (
    <path d="M100 18q58 0 58 66 0 40 14 84-72 26-144 0 14-44 14-84 0-66 58-66Z" fill="#5540b0" />
  ),
  kunle: null,
  ngozi: null,
  musa: null,
  kemi: (
    <>
      <path d="M100 30q56 0 56 62v98q-14 8-26 0V90H70v100q-12 8-26 0V92q0-62 56-62Z" fill={HAIR} />
      <path d="M57 80v108M143 80v108" {...line} stroke="#4a3a5c" strokeWidth="3" />
      <path d="M46 184h22M132 184h22" {...line} stroke="#58cdcb" strokeWidth="7" />
    </>
  ),
  dayo: null,
  mama: <circle cx="100" cy="18" r="22" fill="#d9d3e6" />,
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
  emeka: (
    <>
      <path d="M58 76q-2-46 42-46t42 46q-12-18-42-18T58 76Z" fill={HAIR} />
      <path
        d="M70 46v24M84 38v24M100 36v22M116 38v24M130 46v24"
        {...line}
        stroke={HAIR}
        strokeWidth="11"
      />
      <path d="M84 60v2M116 60v2" {...line} stroke="#ffcb52" strokeWidth="9" />
      <path d="M92 126q8 10 16 0" {...line} stroke={HAIR} strokeWidth="7" />
    </>
  ),
  halima: (
    <>
      <path
        fillRule="evenodd"
        d="M100 20q50 0 50 62 0 44 10 82-60 34-120 0 10-38 10-82 0-62 50-62ZM100 50q-32 0-32 38t32 40q32-2 32-40t-32-38Z"
        fill="#6a4fcf"
      />
      <path d="M70 136q30 26 74-6M58 160q44 22 84-4" {...line} stroke="#5540b0" strokeWidth="5" />
      <circle cx="136" cy="134" r="6" fill="#ffcb52" />
    </>
  ),
  kunle: (
    <>
      <path d="M61 62q-6 16 0 28M139 62q6 16 0 28" {...line} stroke="#d9d3e6" strokeWidth="11" />
      <path
        d="M62 90q0 46 38 48 38-2 38-48-4 14-16 14-10-6-22-6t-22 6q-12 0-16-14Z"
        fill="#d9d3e6"
      />
      <path d="M80 48q10-6 20-6" {...line} stroke="#a5694c" strokeWidth="5" />
    </>
  ),
  ngozi: (
    <>
      <path d="M61 72q-4-42 39-42t39 42q-6-18-18-20H79q-12 2-18 20Z" fill="#e0a02f" />
      <g {...line} stroke="#58cdcb" strokeWidth="5">
        <circle cx="58" cy="114" r="13" />
        <circle cx="142" cy="114" r="13" />
      </g>
    </>
  ),
  musa: (
    <>
      <path d="M60 60 66 18q34-14 68 0l6 42q-40-16-80 0Z" fill="#fff" />
      <path
        d="m66 48 8-12 8 10 9-12 9 11 9-11 9 12 8-10 8 12"
        {...line}
        stroke="#38b3b1"
        strokeWidth="5"
      />
      <path d="M68 26q32-12 64 0" {...line} stroke="#ff9470" strokeWidth="5" />
      <path d="M62 60q-2 8 0 16M138 60q2 8 0 16" {...line} stroke={HAIR} strokeWidth="6" />
      <path d="M86 126q14 12 28 0" {...line} stroke={HAIR} strokeWidth="8" />
    </>
  ),
  kemi: (
    <>
      <path d="M60 74q0-42 40-42t40 42q-10-20-40-22-30 2-40 22Z" fill={HAIR} />
      <path d="M58 58q42-30 84 0" {...line} stroke="#ff9470" strokeWidth="13" />
      <path d="M100 36Q74 6 66 26q-2 16 34 14 36 2 34-14-8-20-34 10Z" fill="#ff9470" />
      <circle cx="100" cy="35" r="8" fill="#ef7a54" />
    </>
  ),
  dayo: (
    <>
      <path d="M61 70q0-38 39-38t39 38q-8-18-20-20H81q-12 2-20 20Z" fill={HAIR} />
      <path d="M58 82q-6-60 42-60t42 60" {...line} stroke="#6a4fcf" strokeWidth="9" />
      <path d="M48 72h12q6 0 6 6v22q0 6-6 6H48Z" fill="#ffcb52" />
      <path d="M152 72h-12q-6 0-6 6v22q0 6 6 6h12Z" fill="#ffcb52" />
    </>
  ),
  mama: (
    <>
      <path d="M59 76q-4-46 41-46t41 46q-8-22-41-28-33 6-41 28Z" fill="#d9d3e6" />
      <g {...line} stroke="#58cdcb" strokeWidth="5">
        <path d="M69 70h26v20q0 5-5 5H74q-5 0-5-5ZM105 70h26v20q0 5-5 5h-16q-5 0-5-5ZM95 78h10" />
      </g>
      <path d="M62 110v8M138 110v8" {...line} stroke="#ffcb52" strokeWidth="8" />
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
  emeka: <path d="M70 146q30 46 60 0" {...line} stroke="#ffcb52" strokeWidth="6" />,
  halima: null,
  kunle: (
    <path
      d="M100 150v130M86 166h28M86 192h28M86 218h28"
      {...line}
      stroke="#ffcb52"
      strokeWidth="5"
    />
  ),
  ngozi: (
    <path
      d="M50 280 150 170M50 240l64-70M86 286l64-70"
      {...line}
      stroke="#ffd9cb"
      strokeWidth="7"
    />
  ),
  musa: (
    <path d="M100 142v80M78 142q22 26 44 0M78 246h44" {...line} stroke="#ffffff" strokeWidth="6" />
  ),
  kemi: (
    <g fill="#ffffff">
      <circle cx="76" cy="200" r="9" />
      <circle cx="122" cy="188" r="9" />
      <circle cx="98" cy="232" r="9" />
      <circle cx="132" cy="246" r="9" />
      <circle cx="66" cy="258" r="9" />
    </g>
  ),
  dayo: <path d="M100 178 82 214h18l-6 34 26-44h-18l10-26Z" fill="#ffffff" />,
  mama: (
    <path
      d="M74 150q26 34 52 0M66 156q34 52 68 0"
      {...line}
      stroke="#ffffff"
      strokeWidth="7"
      strokeDasharray="1 12"
    />
  ),
};

/** Party clothes go over whatever the player already has on. */
const WEAR: Record<PartyWear, ReactNode> = {
  crown: (
    <>
      <path d="M58 44 50-10l27 24L100-20l23 34 27-24-8 54q-42-16-84 0Z" fill="#ffcb52" />
      <path d="M58 44q42-16 84 0l-2 11q-40-14-80 0Z" fill="#f0b430" />
      <circle cx="100" cy="16" r="7" fill="#ff9470" />
      <circle cx="74" cy="24" r="5" fill="#58cdcb" />
      <circle cx="126" cy="24" r="5" fill="#58cdcb" />
    </>
  ),
  gele: (
    <>
      <path d="M52 62Q4 30 24-8q36-28 72 6 30-38 82-10 24 42-24 76Z" fill="#ffcb52" />
      <path d="M24-8q36-28 72 6L88 58 52 62Q4 30 24-8Z" fill="#f0b430" />
      <path d="M56 70q6-38 44-38t44 38q-20-22-44-22T56 70Z" fill="#ffcb52" />
      <path
        d="M40-8q14 26 34 54M66-14q8 28 16 56M158-10q-22 24-38 52M130-16q-12 28-16 54"
        {...line}
        stroke="#ff9470"
        strokeWidth="4"
      />
    </>
  ),
  agbada: null,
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

function ArmShape({
  from,
  arm,
  skin,
  top,
  topShade,
}: {
  from: readonly [number, number];
  arm: Arm;
  skin: string;
  top: string;
  topShade: string;
}) {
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
  outfit,
  wear,
  shades = false,
}: {
  who: Who;
  mood?: Mood;
  look?: readonly [number, number];
  left?: Arm;
  right?: Arm;
  legs?: boolean;
  /** Drawn over the body and under the arms, so hands can hold it. */
  held?: ReactNode;
  outfit?: Outfit;
  wear?: PartyWear | null;
  /** Dark glasses, for whoever is last. */
  shades?: boolean;
}) {
  const { skin, shade, legs: trousers, shoe } = CAST[who];
  const robe = wear === "agbada";
  const { top, topShade } = robe
    ? { top: "#ffffff", topShade: "#dcd3f2" }
    : outfit
      ? OUTFITS[outfit]
      : CAST[who];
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
      {robe ? (
        <>
          <path
            d="M60 144Q6 172 0 300q50 18 100 14 50 4 100-14-6-128-60-156-40 26-80 0Z"
            fill={top}
          />
          <path d="M140 144q54 28 60 156-14 6-30 9-2-104-46-152Z" fill={topShade} />
          <path
            d="M76 148q24 30 48 0M100 170v70M80 184q20 18 40 0M80 206q20 18 40 0"
            {...line}
            stroke="#f0b430"
            strokeWidth="6"
          />
        </>
      ) : (
        DETAIL[who]
      )}
      <circle cx="61" cy="86" r="10" fill={shade} />
      <circle cx="139" cy="86" r="10" fill={shade} />
      <path d="M62 76q0-40 38-40t38 40v14q0 40-38 40T62 90Z" fill={skin} />
      <Eyes look={look} delay={BLINK[who]} />
      {FRONT[who]}
      <path d={BROWS[mood]} {...line} stroke={HAIR} strokeWidth="5" />
      <path d="M95 97q5 4 10 0" {...line} stroke={shade} strokeWidth="5" />
      {who === "bayo" || who === "kunle" ? (
        <ellipse cx="100" cy="110" rx="19" ry="12" fill={skin} />
      ) : null}
      <g className={`mouth-${mood}`}>{MOUTH[mood]}</g>
      {mood === "worried" && (
        <path d="M150 48q9 13 0 17-9-4 0-17ZM46 60q8 12 0 16-8-4 0-16Z" fill="#58cdcb" />
      )}
      {shades && (
        <>
          <path d="M66 72h30v12q0 13-15 13T66 84ZM104 72h30v12q0 13-15 13t-15-13Z" fill="#17152b" />
          <path d="M60 73h80" {...line} stroke="#17152b" strokeWidth="6" />
          <path d="m73 78 6 8M111 78l6 8" {...line} stroke="#907ad6" strokeWidth="4" />
        </>
      )}
      {wear && WEAR[wear]}
      {held}
      <ArmShape from={[56, 172]} arm={left} skin={skin} top={top} topShade={topShade} />
      <ArmShape from={[144, 172]} arm={right} skin={skin} top={top} topShade={topShade} />
    </g>
  );
}
