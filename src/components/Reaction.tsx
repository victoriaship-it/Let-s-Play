"use client";

import { useSound } from "@/core/sound";
import type { Arm } from "./art/Person";
import { Person } from "./art/Person";
import { BACKDROP, useLook } from "./PlayerFace";

const UP: [Arm, Arm] = [
  [-6, 130, 14, 50],
  [206, 130, 186, 50],
];
const HEAD_IN_HANDS: [Arm, Arm] = [
  [4, 220, 70, 150],
  [196, 220, 130, 150],
];

/** The people this turn was about, celebrating or regretting it. */
export function Reaction({
  playerIds,
  happy,
  silent = false,
}: {
  playerIds: readonly string[];
  happy: boolean;
  /** Something else on the screen makes a sound already. */
  silent?: boolean;
}) {
  useSound(silent ? null : happy ? "right" : "wrong");
  return (
    <div aria-hidden className="flex flex-wrap gap-3">
      {playerIds.slice(0, 4).map((id) => (
        <One key={id} playerId={id} happy={happy} />
      ))}
    </div>
  );
}

function One({ playerId, happy }: { playerId: string; happy: boolean }) {
  const look = useLook(playerId);
  const [left, right] = happy ? UP : HEAD_IN_HANDS;
  return (
    <svg
      viewBox="-24 -22 248 232"
      className={`slide-pop h-32 rounded-3xl sm:h-40 ${BACKDROP[look.outfit]}`}
    >
      <Person
        who={look.face}
        outfit={look.outfit}
        mood={happy ? "laugh" : "worried"}
        left={left}
        right={right}
      />
    </svg>
  );
}
