import type { ReactNode } from "react";
import type { GameId } from "@/core/types";
import { Person } from "./Person";
import { Microphone, Slipper } from "./props";

export const DRAWINGS: Record<GameId, ReactNode> = {
  impostor: <Person who="chidinma" mood="worried" look={[5, 0]} left={[14, 230, 82, 150]} />,
  "powerpoint-party": (
    <>
      <Person who="bayo" mood="shout" look={[-4, 0]} left={[0, 190, 6, 118]} />
      <path d="M6 118-8 40" fill="none" stroke="#6b3f22" strokeWidth="7" strokeLinecap="round" />
    </>
  ),
  "make-it-make-sense": (
    <Person
      who="tolu"
      mood="shout"
      look={[4, 0]}
      left={[14, 236, 92, 236]}
      right={[206, 180, 214, 104]}
    />
  ),
  "debate-arena": (
    <Person
      who="auntie"
      mood="smug"
      look={[-5, 0]}
      left={[14, 236, 92, 236]}
      right={[186, 236, 108, 240]}
    />
  ),
  charades: (
    <Person
      who="sola"
      mood="laugh"
      look={[3, 0]}
      left={[-6, 130, 14, 58]}
      right={[206, 130, 186, 58]}
    />
  ),
  "pitch-me": (
    <>
      <Person
        who="bayo"
        mood="laugh"
        look={[4, 0]}
        left={[14, 236, 92, 240]}
        right={[206, 176, 214, 122]}
      />
      <Slipper x={216} y={82} />
    </>
  ),
  "family-meeting": (
    <Person
      who="sola"
      mood="worried"
      look={[0, -4]}
      left={[4, 220, 70, 150]}
      right={[196, 220, 130, 150]}
    />
  ),
  "say-it-like": (
    <>
      <Person
        who="chidinma"
        mood="shout"
        look={[-4, 0]}
        left={[2, 190, 44, 132]}
        right={[190, 236, 108, 240]}
      />
      <Microphone x={50} y={106} />
    </>
  ),
};
/** Each game's colour. Neighbours on the Games page never share one. */
export const FIELD: Record<GameId, string> = {
  impostor: "bg-accent",
  "powerpoint-party": "bg-coral",
  "make-it-make-sense": "bg-lilac",
  "debate-arena": "bg-aqua",
  charades: "bg-aqua",
  "pitch-me": "bg-lilac",
  "family-meeting": "bg-accent",
  "say-it-like": "bg-coral",
};

/** Somebody from the cast for each game. Decoration: the name is always written next to it. */
export function GameArt({ game, className = "" }: { game: GameId; className?: string }) {
  return (
    <span aria-hidden className={`block overflow-hidden ${FIELD[game]} ${className}`}>
      <svg
        viewBox="-60 -52 320 262"
        className="block h-full w-full"
        preserveAspectRatio="xMidYMax meet"
      >
        {DRAWINGS[game]}
      </svg>
    </span>
  );
}
