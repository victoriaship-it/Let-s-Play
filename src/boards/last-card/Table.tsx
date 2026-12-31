import type { ReactNode } from "react";
import { Face } from "@/components/PlayerFace";
import type { Seat } from "@/core/types";
import { Plank, WoodPaint } from "../ayo/Wood";
import { CardBack } from "./CardFace";
import type { Card } from "./rules";

const LIFTED = "rounded-[.5rem] shadow-[0_2px_5px_rgba(20,12,40,.45)] lg:rounded-[.7rem]";

/** A cloth table with a wooden edge. */
export const ClothTable = ({ children }: { children: ReactNode }) => (
  <div className="relative overflow-hidden rounded-[2.2rem] p-2.5 shadow-[0_.7rem_1rem_-.5rem_rgba(23,21,43,.5)] lg:rounded-[3.5rem] lg:p-4">
    <WoodPaint />
    <Plank />
    <div className="relative grid gap-3 rounded-[1.7rem] bg-[radial-gradient(ellipse_at_50%_40%,#7862c4,#4a3c91)] px-2 pt-2 pb-4 shadow-[inset_0_4px_12px_rgba(20,12,40,.6)] lg:gap-5 lg:rounded-[2.6rem] lg:pt-4 lg:pb-7">
      {children}
    </div>
  </div>
);

/** What the others are holding, seen from across the table. */
export function Others({
  seats,
  counts,
  hide,
}: {
  seats: readonly Seat[];
  counts: readonly number[];
  /** The seat whose cards are open below the table. */
  hide: number | null;
}) {
  return (
    <div aria-hidden className="flex justify-evenly">
      {seats.map((seat, i) => {
        if (i === hide) return null;
        const shown = Math.min(counts[i]!, 7);
        return (
          <div key={i} className="grid justify-items-center">
            <div className="flex">
              {Array.from({ length: shown }, (_, c) => {
                const d = c - (shown - 1) / 2;
                return (
                  <span
                    key={c}
                    className="-ml-4 block first:ml-0 lg:-ml-7"
                    style={{ transform: `translateY(${-d * d * 1.2}px) rotate(${-d * 6}deg)` }}
                  >
                    <CardBack className={`h-9 lg:h-16 ${LIFTED}`} />
                  </span>
                );
              })}
            </div>
            <Face
              look={seat.look}
              className="relative -mt-3 size-8 border-2 border-white lg:-mt-5 lg:size-12"
            />
          </div>
        );
      })}
    </div>
  );
}

/** The cards that are left, as a pile that gets thinner. */
export function MarketPile({ count }: { count: number }) {
  const layers = count ? 1 + Math.min(4, Math.floor(count / 7)) : 0;
  return (
    <span className="relative block h-26 w-[4.65rem] lg:h-44 lg:w-[7.85rem]">
      <span className="absolute inset-0 rounded-[.5rem] border-2 border-dashed border-white/40" />
      {Array.from({ length: layers }, (_, i) => (
        <span
          key={i}
          className="absolute inset-0"
          style={{ translate: `${i * -1.5}px ${i * -2.5}px` }}
        >
          <CardBack className={`size-full ${LIFTED}`} />
        </span>
      ))}
    </span>
  );
}

/** Nobody puts a card down perfectly straight. The same card always lies the same way. */
export function lying(card: Card) {
  const n = [...card.id].reduce((sum, letter) => sum + letter.charCodeAt(0) * 7, card.number * 13);
  return {
    transform: `translate(${(n % 11) - 5}px, ${(n % 7) - 3}px) rotate(${(n % 21) - 10}deg)`,
  };
}
export const PILE_CARD = `h-26 lg:h-44 ${LIFTED}`;

const IN_A_ROW = 7;

/** Cards held like a fan. With many cards, there are more rows, so each one can still be tapped. */
export function Fan({
  cards,
  label,
  children,
}: {
  cards: readonly Card[];
  label: string;
  children: (card: Card) => ReactNode;
}) {
  const rows = Math.max(1, Math.ceil(cards.length / IN_A_ROW));
  const each = Math.ceil(cards.length / rows);
  return (
    <ul
      aria-label={label}
      data-testid="hand"
      className="relative mx-1 [--w:5.300rem] lg:[--w:8.25rem]"
      style={{ height: `calc(var(--w) * ${1.4 + (rows - 1) * 0.72} + 1.6rem)` }}
    >
      {cards.map((card, i) => {
        const row = Math.floor(i / each);
        const n = Math.min(each, cards.length - row * each);
        const d = (i % each) - (n - 1) / 2;
        const turn = Math.min(5, 24 / n);
        return (
          <li
            key={card.id}
            className="card-deal absolute w-(--w)"
            style={{
              left: `calc(50% - var(--w) / 2 + ${d} * min(var(--w) * .8, (100% - var(--w) - 1rem) / ${Math.max(1, n - 1)}))`,
              top: `calc(var(--w) * ${row * 0.72 + d * d * turn * 0.0045} + .9rem)`,
              transform: `rotate(${d * turn}deg)`,
              animationDelay: `${i * 50}ms`,
            }}
          >
            {children(card)}
          </li>
        );
      })}
    </ul>
  );
}
export const HAND_CARD = `w-full ${LIFTED}`;
