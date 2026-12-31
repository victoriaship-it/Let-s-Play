import { useId } from "react";
import { OUTFITS, Person, type Mood } from "@/components/art/Person";
import type { Look, Outfit } from "@/core/types";

const BEHIND: Record<Outfit, string> = {
  coral: OUTFITS.aqua.top,
  sun: "#b79cf5",
  aqua: OUTFITS.coral.top,
  plum: "#dabfff",
};

/** A character's head in a circle, for inside a drawing. */
export function Token({
  look,
  x = 0,
  y = 0,
  size,
  mood = "smile",
  raised = false,
}: {
  look: Look;
  x?: number;
  y?: number;
  size: number;
  mood?: Mood;
  /** Thick, and standing on the board. */
  raised?: boolean;
}) {
  const clip = useId();
  return (
    <svg
      x={x - size / 2}
      y={y - size / 2}
      width={size}
      height={size}
      viewBox="0 0 200 200"
      overflow="visible"
    >
      {raised && (
        <>
          <ellipse cx="114" cy="136" rx="102" ry="96" fill="#120a1e" fillOpacity=".35" />
          <circle cx="100" cy="117" r="99" fill="#17152b" />
        </>
      )}
      <clipPath id={clip}>
        <circle cx="100" cy="100" r="94" />
      </clipPath>
      <circle cx="100" cy="100" r="94" fill={BEHIND[look.outfit]} />
      <g clipPath={`url(#${clip})`}>
        <g transform="translate(0 14)">
          <Person who={look.face} outfit={look.outfit} mood={mood} />
        </g>
      </g>
      <circle cx="100" cy="100" r="94" fill="none" stroke="#2c2a4a" strokeWidth="10" />
    </svg>
  );
}
