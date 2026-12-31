import type { Holiday, Today } from "./today";

const line = { fill: "none", strokeLinecap: "round", strokeLinejoin: "round" } as const;
const COLOURS = ["#ff9470", "#ffcb52", "#58cdcb", "#dabfff"];
const SPOTS = Array.from({ length: 32 }, (_, i) => i * 50 + 25);
/** How low the string hangs at this point. It is tied up every 400. */
const sag = (x: number) => 8 + 30 * Math.sin(((x % 400) / 400) * Math.PI);
const STRING = `M0 8${[0, 1, 2, 3].map((i) => `Q${i * 400 + 200} 68 ${(i + 1) * 400} 8`).join("")}`;

/** On the wall, behind everybody. The middle is what a phone shows. */
export function WallDecorations({ holiday, year }: Today) {
  if (!holiday) return null;
  if (holiday === "independence") {
    return (
      <g>
        <path d={STRING} {...line} stroke="#fff" strokeWidth="4" />
        {SPOTS.map((x, i) => (
          <path
            key={x}
            d={`M${x - 19} ${sag(x) - 1}h38l-19 40Z`}
            fill={i % 3 === 1 ? "#fff" : "#1f9d61"}
          />
        ))}
      </g>
    );
  }
  return (
    <g>
      <path
        d={STRING}
        {...line}
        stroke={holiday === "christmas" ? "#1f9d61" : "#907ad6"}
        strokeWidth="5"
      />
      {SPOTS.map((x, i) => (
        <ellipse
          key={x}
          cx={x}
          cy={sag(x) + 13}
          rx="8"
          ry="12"
          fill={COLOURS[i % 4]}
          className="twinkle"
          style={{ animationDelay: `${(i % 4) * 0.4}s` }}
        />
      ))}
      {holiday === "christmas" && (
        <g transform="translate(1450 180)">
          <path d="M-14 250h28v50h-28Z" fill="#6b3f22" />
          <path d="M0 0 62 100H34l52 80H46l60 80h-212l60-80h-40l52-80h-28Z" fill="#1f9d61" />
          <path d="M0-26 7-8l19 1-15 12 5 18L0 13l-16 10 5-18-15-12 19-1Z" fill="#ffcb52" />
          {[
            [-20, 84],
            [22, 110],
            [-44, 166],
            [8, 178],
            [48, 236],
            [-14, 230],
            [-66, 242],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r="9" fill={COLOURS[i % 4]} />
          ))}
          <path d="M-110 262h60v44h-60ZM56 270h52v36H56Z" fill="#ff9470" />
          <path d="M-85 262h10v44h-10ZM77 270h10v36H77Z" fill="#fff" />
        </g>
      )}
      {holiday === "new-year" &&
        [...String(year)].map((digit, i) => {
          const x = [588, 730, 874, 1016][i]!;
          return (
            <g key={i} className="film-breathe" style={{ animationDelay: `${i * 0.35}s` }}>
              <path d={`M${x} 150q-10 60 6 130`} {...line} stroke="#907ad6" strokeWidth="4" />
              <path d={`M${x - 8} 152h16l-8-12Z`} fill={COLOURS[i]} />
              <ellipse cx={x} cy="106" rx="34" ry="40" fill={COLOURS[i]} />
              <text
                x={x}
                y="122"
                textAnchor="middle"
                fontSize="46"
                fill="#2c2a4a"
                className="font-display"
              >
                {digit}
              </text>
            </g>
          );
        })}
    </g>
  );
}

/** Drawn over somebody's hair, in the same 200 wide box as the person. */
export function HolidayHat({ holiday }: { holiday: Holiday }) {
  if (holiday === "christmas") {
    return (
      <g>
        <path d="M60 46Q70-14 128-8q30 6 34 44-22-24-36-14l14 26Z" fill="#e0483e" />
        <path d="M54 50q46-20 92 0" {...line} stroke="#fff" strokeWidth="17" />
        <circle cx="162" cy="42" r="12" fill="#fff" />
      </g>
    );
  }
  if (holiday === "new-year") {
    return (
      <g>
        <path d="M70 42 100-34l30 76q-30 12-60 0Z" fill="#58cdcb" />
        <path d="M82 12l38 12M91-10l20 7" {...line} stroke="#fff" strokeWidth="7" />
        <circle cx="100" cy="-36" r="11" fill="#ffcb52" />
      </g>
    );
  }
  return (
    <g>
      <path d="M178 126V18" {...line} stroke="#6b3f22" strokeWidth="5" />
      <path d="M180 18h22v46h-22ZM224 18h22v46h-22Z" fill="#1f9d61" />
      <path d="M202 18h22v46h-22Z" fill="#fff" />
    </g>
  );
}
