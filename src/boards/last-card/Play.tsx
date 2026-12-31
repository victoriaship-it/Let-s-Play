"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { HoldingPhone } from "@/components/PassPicture";
import { withNames, type PlayProps } from "../board";
import { TableLayout } from "../TableLayout";
import { useAfter } from "../useAfter";
import { CardBack, CardFace, ShapeMark } from "./CardFace";
import {
  canPlay,
  chooseCard,
  goToMarket,
  play,
  POWERS,
  SHAPES,
  topOf,
  type Card,
  type LastCardState,
  type Shape,
} from "./rules";

const nameOf = ({ shape, number }: Card) =>
  [shape ? `${shape} ${number}` : "20", POWERS[number]].filter(Boolean).join(", ");

export function Play({ seats, state, commit }: PlayProps<LastCardState>) {
  const { turn, winner, hands, needed, owed } = state;
  const seat = seats[turn]!;
  const over = winner !== null;
  const people = seats.flatMap((s, i) => (s.bot ? [] : [i]));
  const alone = people.length === 1;
  /** Whose cards are open. Kept only in memory, so a refresh hides them again. */
  const [open, setOpen] = useState<number | null>(null);
  /** The cards somebody has just picked. They look at them before the phone moves on. */
  const [picked, setPicked] = useState<{ seat: number; cards: Card[] } | null>(null);
  /** An "I need" card that is waiting for a shape. */
  const [asking, setAsking] = useState<Card | null>(null);

  useEffect(() => {
    if (alone) return;
    const hide = () => {
      setOpen(null);
      setPicked(null);
      setAsking(null);
    };
    window.addEventListener("pagehide", hide);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("pagehide", hide);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [alone]);

  useAfter(
    seat.bot && !over ? 1700 : null,
    () => {
      const choice = chooseCard(state);
      commit(choice ? play(state, choice.card, choice.need) : goToMarket(state));
    },
    state,
  );

  const top = topOf(state);
  const viewer = picked?.seat ?? (alone ? people[0]! : open === turn ? turn : null);
  const yours = !over && !seat.bot && viewer === turn && !picked;

  const put = (card: Card, need: Shape | null = null) => {
    setAsking(null);
    const next = play(state, card, need);
    if (next.turn !== turn) setOpen(null);
    commit(next);
  };
  const market = () => {
    setAsking(null);
    const next = goToMarket(state);
    if (!alone && next.winner === null) {
      setPicked({ seat: turn, cards: next.hands[turn]!.slice(hands[turn]!.length) });
    }
    setOpen(null);
    commit(next);
  };
  const tap = (card: Card) => (card.shape === null ? setAsking(card) : put(card));

  const hand = viewer === null ? [] : hands[viewer]!;
  const options = yours ? hand.filter((card) => canPlay(state, card)) : [];

  return (
    <TableLayout
      seats={seats}
      turn={picked?.seat ?? turn}
      over={over}
      note={
        asking
          ? "Which shape do you need?"
          : picked
            ? `You picked ${picked.cards.length === 1 ? "this card" : `these ${picked.cards.length} cards`}.`
            : state.note || (yours ? "Match the shape or the number." : "")
      }
      detail={(s) => {
        const left = hands[s]!.length;
        return left === 1 ? "Last card!" : `${left} cards`;
      }}
      moodOf={(s) =>
        winner === s
          ? "laugh"
          : hands[s]!.length === 1
            ? "smug"
            : hands[s]!.length > 8
              ? "worried"
              : "smile"
      }
      controls={
        picked ? (
          <Button className="min-h-14 text-lg" onClick={() => setPicked(null)}>
            Hide my cards
          </Button>
        ) : asking ? (
          <div className="grid gap-2">
            <div role="group" aria-label="Shapes" className="grid grid-cols-5 gap-2 lg:grid-cols-3">
              {SHAPES.map((shape) => (
                <button
                  key={shape}
                  type="button"
                  aria-label={`I need ${shape}`}
                  onClick={() => put(asking, shape)}
                  className="grid min-h-14 place-items-center rounded-2xl border-2 border-line bg-surface hover:bg-paper"
                >
                  <svg viewBox="-32 -32 64 64" aria-hidden className="size-9">
                    <ShapeMark shape={shape} />
                  </svg>
                </button>
              ))}
            </div>
            <button
              type="button"
              className="min-h-11 text-sm underline"
              onClick={() => setAsking(null)}
            >
              Play something else
            </button>
          </div>
        ) : viewer === null && !over && !seat.bot ? null : (
          <Button className="min-h-14 text-lg" disabled={!yours} onClick={market}>
            <span className="truncate">
              {!yours && !over
                ? `${seat.name} is playing`
                : owed
                  ? `Pick ${owed} cards`
                  : "Go to market"}
            </span>
          </Button>
        )
      }
    >
      <div className="grid gap-4 lg:gap-6">
        <div className="flex items-center justify-center gap-5 rounded-3xl bg-paper p-3 lg:gap-8 lg:p-6">
          <div className="relative">
            <CardBack className="h-28 lg:h-44" />
            <span className="absolute inset-x-0 -bottom-1 mx-auto w-fit rounded-full bg-surface px-2.5 text-sm font-bold">
              {state.market.length} left
            </span>
          </div>
          <div
            key={top.id}
            role="img"
            aria-label={`On the table: ${nameOf(top)}`}
            className="slide-pop"
          >
            <CardFace card={top} className="h-28 lg:h-44" />
          </div>
          {needed && (
            <p className="grid justify-items-center gap-1 text-center text-sm font-bold">
              I need
              <svg
                viewBox="-32 -32 64 64"
                role="img"
                aria-label={needed}
                className="size-12 lg:size-16"
              >
                <ShapeMark shape={needed} />
              </svg>
            </p>
          )}
        </div>

        {viewer !== null ? (
          <ul
            aria-label={`${seats[viewer]!.name}'s cards`}
            data-testid="hand"
            className="flex flex-wrap justify-center gap-2 lg:gap-3"
          >
            {(picked ? picked.cards : hand).map((card) => {
              const can = options.includes(card);
              return (
                <li key={card.id}>
                  <button
                    type="button"
                    disabled={!can}
                    aria-label={nameOf(card)}
                    aria-pressed={asking?.id === card.id || undefined}
                    onClick={() => tap(card)}
                    className={`block rounded-xl transition-transform ${can ? "-translate-y-1 hover:-translate-y-2.5" : yours ? "cursor-default opacity-45" : "cursor-default"} aria-pressed:outline-4 aria-pressed:outline-ink`}
                  >
                    <CardFace
                      card={card}
                      className={hand.length > 10 ? "h-20 lg:h-28" : "h-24 lg:h-36"}
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        ) : (
          !over &&
          !seat.bot && (
            <div className="grid justify-items-center gap-3 text-center">
              <p className="font-display text-2xl leading-tight wrap-anywhere">
                Pass to {seat.name}
              </p>
              <div className="w-48">
                <HoldingPhone look={seat.look} />
              </div>
              <Button className="min-h-14 text-lg wrap-anywhere" onClick={() => setOpen(turn)}>
                I&apos;m {seat.name}, show my cards
              </Button>
            </div>
          )
        )}
        {over && <p className="text-center text-lg">{withNames(state.note, seats)}</p>}
      </div>
    </TableLayout>
  );
}
