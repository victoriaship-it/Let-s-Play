import type { Award } from "@/core/scoring/scoring";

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
            className="flex justify-between gap-4 rounded-2xl border-2 border-ink bg-surface px-4 py-3 text-lg font-bold"
          >
            <span className="min-w-0 truncate">{nameOf(id)}</span>
            <span className="tabular-nums">+{points}</span>
          </li>
        ))}
    </ul>
  );
}
