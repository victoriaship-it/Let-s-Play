import type { Award } from "@/core/scoring/scoring";
import { PlayerFace } from "./PlayerFace";

export function RoundPoints({
  awards,
  nameOf,
}: {
  awards: readonly Award[];
  nameOf: (playerId: string) => string;
}) {
  const totals = new Map<string, number>();
  for (const { playerId, points } of awards) {
    totals.set(playerId, (totals.get(playerId) ?? 0) + points);
  }
  return (
    <ul className="grid gap-2" aria-label="Points this round">
      {[...totals]
        .sort((a, b) => b[1] - a[1])
        .map(([id, points]) => (
          <li
            key={id}
            className="flex items-center gap-3 rounded-2xl bg-paper py-2 pr-4 pl-2 font-bold"
          >
            <PlayerFace playerId={id} mood={points > 0 ? "laugh" : "flat"} className="size-11" />
            <span className="min-w-0 flex-1 truncate">{nameOf(id)}</span>
            <span className="tabular-nums">+{points}</span>
          </li>
        ))}
    </ul>
  );
}
