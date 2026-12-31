"use client";

import { useNight, useNightReady } from "@/core/session/store";
import { playSound } from "@/core/sound";

/** Turns every game sound on or off. The choice is remembered on this device. */
export function SoundButton({
  wide = false,
  className = "",
}: {
  wide?: boolean;
  className?: string;
}) {
  const off = useNight((s) => s.soundOff);
  const setOff = useNight((s) => s.setSoundOff);
  const ready = useNightReady();
  const label = off ? "Turn sound on" : "Turn sound off";
  return (
    <button
      type="button"
      disabled={!ready}
      aria-label={wide ? undefined : label}
      onClick={() => {
        setOff(!off);
        playSound("right");
      }}
      className={`inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 font-bold ${wide ? "" : "w-9 justify-center"} ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden className="size-6">
        <g
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z" fill="currentColor" />
          <path
            d={
              off
                ? "m16 9.500 5 5m0-5-5 5"
                : "M15.500 9.200a4 4 0 0 1 0 5.600M18.300 6.500a8 8 0 0 1 0 11"
            }
          />
        </g>
      </svg>
      {wide && label}
    </button>
  );
}
