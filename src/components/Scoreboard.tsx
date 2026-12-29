import type { Standing } from "@/core/scoring/scoring";

export function Scoreboard({ standings }: { standings: readonly Standing[] }) {
  return (
    <ol className="grid gap-2" aria-label="Ranking">
      {standings.map(({ player, points, rank }) => (
        <li
          key={player.id}
          className="flex items-center gap-4 rounded-md bg-surface px-4 py-3 text-lg"
        >
          <span className="w-8 font-black tabular-nums">{rank}</span>
          <span className="min-w-0 flex-1 truncate font-bold">
            {player.name}
          </span>
          <span className="font-black tabular-nums">
            {points}{" "}
            <span className="text-sm font-bold">
              {points === 1 ? "pt" : "pts"}
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}
