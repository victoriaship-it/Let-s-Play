"use client";

import type { Look } from "@/core/types";
import { Person } from "./art/Person";
import { useLook } from "./PlayerFace";

/** The person whose turn it is, holding the phone. */
export function PassPicture({ playerId }: { playerId: string }) {
  return <HoldingPhone look={useLook(playerId)} />;
}

export function HoldingPhone({ look: { face, outfit } }: { look: Look }) {
  return (
    <svg
      viewBox="-20 -46 330 270"
      aria-hidden
      className="mx-auto my-auto block w-full max-w-72 rounded-3xl"
    >
      <Person
        who={face}
        outfit={outfit}
        mood="laugh"
        look={[5, 1]}
        left={[14, 236, 92, 240]}
        right={[210, 200, 262, 172]}
      />
      <g transform="translate(270 150) rotate(12)">
        <rect x="-20" y="-36" width="40" height="70" rx="8" fill="#2c2a4a" />
        <rect x="-15" y="-29" width="30" height="54" rx="4" fill="#dabfff" />
        <path d="M-5-11v18l15-9z" fill="#2c2a4a" />
      </g>
    </svg>
  );
}
