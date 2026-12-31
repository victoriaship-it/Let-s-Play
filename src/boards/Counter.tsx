/** Light from the top left. It goes over any colour. */
const Shine = () => (
  <defs>
    <radialGradient id="counter-shine" cx=".34" cy=".26" r=".85">
      <stop offset="0" stopColor="#fff" stopOpacity=".75" />
      <stop offset=".35" stopColor="#fff" stopOpacity=".12" />
      <stop offset=".7" stopColor="#000" stopOpacity=".05" />
      <stop offset="1" stopColor="#000" stopOpacity=".38" />
    </radialGradient>
  </defs>
);

/** A thick plastic counter, a little under one square wide, drawn round (0, 0). */
export const Counter = ({ colour }: { colour: string }) => (
  <>
    <Shine />
    <ellipse cx=".07" cy=".15" rx=".43" ry=".41" fill="#120a1e" fillOpacity=".35" />
    <circle cy=".08" r=".4" fill={colour} />
    <circle cy=".08" r=".4" fill="#000" fillOpacity=".42" />
    <circle cy="-.02" r=".4" fill={colour} />
    <circle cy="-.02" r=".4" fill="url(#counter-shine)" />
    <circle cy="-.02" r=".25" fill={colour} stroke="#000" strokeOpacity=".28" strokeWidth=".035" />
    <circle cy="-.02" r=".235" fill="url(#counter-shine)" />
  </>
);
