type Spot = readonly [x: number, y: number];
const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
const at = (x: number, y: number) => `${x.toFixed(3)} ${y.toFixed(3)}`;
const shape = (spots: readonly Spot[]) => `M${spots.map(([x, y]) => at(x, y)).join("L")}Z`;

export function Ladder({ from: [x1, y1], to: [x2, y2] }: { from: Spot; to: Spot }) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  const count = Math.round(length / 0.42);
  const rails = `M-.16-.18H${at(length + 0.16, -0.18)}M-.16.18H${at(length + 0.16, 0.18)}`;
  const rungs = Array.from({ length: count }, (_, i) => {
    const x = ((i + 0.5) * length) / count;
    return `M${at(x, -0.18)}L${at(x, 0.18)}`;
  }).join("");
  const turn = `translate(${x1} ${y1}) rotate(${angle.toFixed(2)})`;
  return (
    <>
      <g transform={`translate(.07 .1) ${turn}`} {...line} stroke="#1a0d22" strokeOpacity=".28">
        <path d={rails + rungs} strokeWidth=".13" />
      </g>
      <g transform={turn} {...line}>
        <path d={rungs} stroke="#4f2c14" strokeWidth=".125" />
        <path d={rungs} stroke="#b5733f" strokeWidth=".08" />
        <path d={rungs} stroke="#e8b583" strokeWidth=".02" />
        <path d={rails} stroke="#4f2c14" strokeWidth=".16" />
        <path d={rails} stroke="#a8683a" strokeWidth=".115" />
        <path d={rails} stroke="#e0a66f" strokeWidth=".03" />
      </g>
      {/* The nails. */}
      <g transform={turn} fill="#2f1808">
        {Array.from({ length: count }, (_, i) =>
          [-0.18, 0.18].map((y) => (
            <circle
              key={`${i}${y}`}
              cx={(((i + 0.5) * length) / count).toFixed(3)}
              cy={y}
              r=".026"
            />
          )),
        )}
      </g>
    </>
  );
}

const SKINS = [
  { back: "#4c9447", mark: "#1f4f28", light: "#b5d97c" },
  { back: "#c97a34", mark: "#64290f", light: "#f6cc82" },
  { back: "#bb4638", mark: "#541315", light: "#f3a884" },
] as const;

const PARTS = 90;

export function Snake({ head, tail, skin }: { head: Spot; tail: Spot; skin: number }) {
  const [dx, dy] = [tail[0] - head[0], tail[1] - head[1]];
  const length = Math.hypot(dx, dy);
  const bends = Math.max(2, Math.round(length / 1.25));
  /** The middle of the body: a wave that starts at the head and ends at the tail. */
  const spine = Array.from({ length: PARTS + 1 }, (_, i): Spot => {
    const t = i / PARTS;
    const sway = Math.sin(Math.PI * bends * t) * 0.34;
    return [head[0] + dx * t - (dy / length) * sway, head[1] + dy * t + (dx / length) * sway];
  });
  /** A real snake has a thin neck, a fat middle and a pointed tail. */
  const girth = (i: number) => {
    const t = i / PARTS;
    return t < 0.18 ? 0.115 + t * 0.36 : 0.165 * (1 - ((t - 0.18) / 0.82) ** 1.9) + 0.015;
  };
  const across = (i: number): Spot => {
    const [a, b] = [spine[Math.max(0, i - 1)]!, spine[Math.min(PARTS, i + 1)]!];
    const far = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [-(b[1] - a[1]) / far, (b[0] - a[0]) / far];
  };
  const beside = (i: number, by: number): Spot => {
    const [nx, ny] = across(i);
    return [spine[i]![0] + nx * by, spine[i]![1] + ny * by];
  };
  const body = (wide: number) =>
    shape([
      ...spine.map((_, i) => beside(i, girth(i) * wide)),
      ...spine.map((_, i) => beside(PARTS - i, -girth(PARTS - i) * wide)),
    ]);
  const gap = Math.max(3, Math.round((PARTS * 0.27) / length));
  const marks = Array.from({ length: Math.floor((PARTS * 0.94) / gap) - 1 }, (_, n) => {
    const i = (n + 1) * gap;
    const half = Math.max(1, Math.round(gap * 0.4));
    return shape([
      spine[i - half]!,
      beside(i, girth(i) * 0.78),
      spine[Math.min(PARTS, i + half)]!,
      beside(i, -girth(i) * 0.78),
    ]);
  }).join("");
  const { back, mark, light } = SKINS[skin % SKINS.length]!;
  const looking =
    (Math.atan2(spine[0]![1] - spine[3]![1], spine[0]![0] - spine[3]![0]) * 180) / Math.PI;
  const whole = body(1);
  return (
    <>
      <path d={whole} transform="translate(.07 .11)" fill="#1a0d22" fillOpacity=".3" />
      <path d={whole} fill={back} stroke={mark} strokeWidth=".035" strokeLinejoin="round" />
      <path d={marks} fill={mark} stroke={light} strokeWidth=".022" strokeLinejoin="round" />
      {/* Light on its back, so that it looks round. */}
      <path d={body(0.3)} transform="translate(-.025 -.045)" fill="#fff" fillOpacity=".28" />
      <g transform={`translate(${at(...spine[0]!)}) rotate(${looking.toFixed(2)})`}>
        <path d="M.3 0H.5m0 0 .1-.07M.5 0l.1.07" {...line} stroke="#c4202a" strokeWidth=".035" />
        <path
          d="M-.16-.115C-.06-.25.1-.25.22-.15.33-.09.35-.05.35 0S.33.09.22.15C.1.25-.06.25-.16.115Z"
          fill={back}
          stroke={mark}
          strokeWidth=".035"
        />
        <path d="M-.12 0-.02-.09.12 0-.02.09Z" fill={mark} stroke={light} strokeWidth=".02" />
        {[-1, 1].map((side) => (
          <g key={side} transform={`scale(1 ${side})`}>
            <ellipse
              cx=".12"
              cy=".125"
              rx=".062"
              ry=".052"
              fill="#f7d34c"
              stroke="#1a0d0a"
              strokeWidth=".022"
            />
            <ellipse cx=".125" cy=".125" rx=".016" ry=".043" fill="#120807" />
            <circle cx=".1" cy=".107" r=".013" fill="#fff" />
            <circle cx=".3" cy=".04" r=".014" fill={mark} />
          </g>
        ))}
      </g>
    </>
  );
}
