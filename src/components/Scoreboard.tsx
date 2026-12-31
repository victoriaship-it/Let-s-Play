import { lookOf } from "@/core/players/looks";
import { longestWord } from "@/core/players/players";
import type { Standing } from "@/core/scoring/scoring";
import { Person, PARTY_WEAR } from "./art/Person";
import { Face } from "./PlayerFace";

/** With more people than this at the bottom, nobody has to hide. */
const MOST_IN_SHADES = 3;

/** The best three on a podium, the leader in party clothes, and whoever is last in dark glasses. */
export function Scoreboard({ standings }: { standings: readonly Standing[] }) {
  const last = standings.at(-1)!;
  const started = standings[0]!.points > last.points;
  const bottom = standings.filter((s) => s.rank === last.rank);
  const hides = (s: Standing) => started && s.rank === last.rank && bottom.length <= MOST_IN_SHADES;
  const podium = started && standings.length >= 3 ? standings.slice(0, 3) : [];

  return (
    <div
      role="list"
      aria-label="Ranking"
      className={`grid grid-cols-1 gap-4 ${podium.length ? "lg:grid-cols-[1.15fr_1fr] lg:items-start lg:gap-8" : ""}`}
    >
      {podium.length > 0 && (
        <div
          role="presentation"
          className="grid grid-cols-[1fr_1.25fr_1fr] items-end overflow-hidden rounded-3xl bg-accent px-3 pt-4 sm:px-8 sm:pt-6"
        >
          {podium.map((s, i) => (
            <Step key={s.player.id} standing={s} place={i} hides={hides(s)} />
          ))}
        </div>
      )}
      <div role="presentation" className="grid min-w-0 grid-cols-1 gap-2.5">
        {standings.slice(podium.length).map((s) => (
          <div
            key={s.player.id}
            role="listitem"
            className="flex items-center gap-3 rounded-2xl bg-surface py-2 pr-5 pl-3"
          >
            <span className="w-7 text-center font-black tabular-nums">{s.rank}</span>
            <Face
              look={lookOf(s.player)}
              mood={hides(s) ? "worried" : "smile"}
              shades={hides(s)}
              className="size-13"
            />
            <span className="min-w-0 flex-1 truncate text-lg font-bold">{s.player.name}</span>
            <Points value={s.points} />
          </div>
        ))}
      </div>
    </div>
  );
}

const Points = ({ value }: { value: number }) => (
  <span className="font-black whitespace-nowrap tabular-nums">
    {value} <span className="text-sm font-bold">{value === 1 ? "pt" : "pts"}</span>
  </span>
);

/** First stands in the middle, second on the left and third on the right. */
const PLACES = ["order-2", "order-1", "order-3"];
/** People with the same rank stand equally high. */
const HEIGHTS = ["h-32 sm:h-36", "h-24 sm:h-28", "h-20 sm:h-22"];

function Step({
  standing: { player, points, rank },
  place,
  hides,
}: {
  standing: Standing;
  place: number;
  hides: boolean;
}) {
  const { face, outfit } = lookOf(player);
  const leads = rank === 1;
  return (
    <div role="listitem" className={`grid min-w-0 justify-items-center ${PLACES[place]}`}>
      <svg viewBox="-14 -40 228 262" aria-hidden className="block w-full max-w-52">
        <Person
          who={face}
          outfit={outfit}
          wear={leads ? PARTY_WEAR[face] : null}
          shades={hides}
          mood={leads ? "smug" : hides ? "worried" : place === 1 ? "smile" : "flat"}
          look={leads ? [0, -3] : place === 1 ? [5, -2] : [-5, -2]}
        />
      </svg>
      <div
        className={`z-1 grid w-full content-center justify-items-center rounded-t-2xl px-1 text-center ${HEIGHTS[rank - 1]} ${leads ? "bg-primary text-white" : "bg-surface"}`}
      >
        <span className="text-sm font-bold tabular-nums">{rank}</span>
        <span
          className={`line-clamp-2 max-w-full font-display leading-tight wrap-anywhere ${longestWord(player.name) > 9 ? "text-xs sm:text-base" : "text-base sm:text-xl"}`}
        >
          {player.name}
        </span>
        <Points value={points} />
      </div>
    </div>
  );
}
