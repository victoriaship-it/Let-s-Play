"use client";

import { lookOf } from "@/core/players/looks";
import { useNight } from "@/core/session/store";
import type { Look, Outfit } from "@/core/types";
import { Person, type Mood, type PartyWear } from "./art/Person";

/** The colour behind each outfit, so that the clothes always stand out. */
export const BACKDROP: Record<Outfit, string> = {
  coral: "bg-aqua",
  sun: "bg-lilac",
  aqua: "bg-coral",
  plum: "bg-accent",
};

type FaceProps = { mood?: Mood; wear?: PartyWear; shades?: boolean; className?: string };

/** Somebody's character in a circle. Decoration: the name is always written next to it. */
export function Face({ look, className = "size-14", ...person }: FaceProps & { look: Look }) {
  return (
    <span
      aria-hidden
      className={`block shrink-0 overflow-hidden rounded-full ${BACKDROP[look.outfit]} ${className}`}
    >
      <svg viewBox="10 -4 180 180" className="size-full">
        <Person who={look.face} outfit={look.outfit} {...person} />
      </svg>
    </span>
  );
}

export const useLook = (playerId: string) =>
  lookOf(useNight((s) => s.players.find((p) => p.id === playerId)));

export function PlayerFace({ playerId, ...props }: FaceProps & { playerId: string }) {
  return <Face look={useLook(playerId)} {...props} />;
}
