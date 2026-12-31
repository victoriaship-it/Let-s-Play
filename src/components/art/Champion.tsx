import type { Look } from "@/core/types";
import { PARTY_WEAR, Person } from "./Person";

/** The winner in party clothes with the trophy. Without a look, it's Auntie, who expected it. */
export function Champion({ look, className = "" }: { look?: Look; className?: string }) {
  return (
    <svg viewBox="-60 -150 320 420" aria-hidden className={`block ${className}`}>
      <g transform="translate(100 -80)">
        <path
          d="M-38-52h76q0 66-38 72-38-6-38-72ZM-9 18H9v24H-9ZM-30 40h60v16h-60Z"
          fill="#ffcb52"
        />
        <path d="M12-52h26q0 66-38 72 14-30 12-72Z" fill="#f0b430" />
        <path
          d="M-38-42q-26 0-22 20t30 20M38-42q26 0 22 20t-30 20"
          fill="none"
          stroke="#ffcb52"
          strokeWidth="9"
        />
      </g>
      <Person
        who={look?.face ?? "auntie"}
        outfit={look?.outfit}
        wear={look && PARTY_WEAR[look.face]}
        mood="laugh"
        look={[0, -4]}
        left={[-30, 90, 66, -30]}
        right={[230, 90, 134, -30]}
      />
    </svg>
  );
}
