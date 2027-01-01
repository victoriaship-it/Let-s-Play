"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/Button";
import { SlowButton } from "@/components/SlowButton";
import { loadWords, playSound, sayWords } from "@/core/sound";
import { HoldingPhone } from "@/components/PassPicture";
import { thinkingMs, withNames, type PlayProps } from "../board";
import { TableLayout } from "../TableLayout";
import { useAfter } from "../useAfter";
import { CardFace, ShapeMark } from "./CardFace";
import { ClothTable, Fan, HAND_CARD, lying, MarketPile, Others, PILE_CARD } from "./Table";
import {
  call,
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

/** One sound for each move: the most important thing that happened. */
function soundOf(before: LastCardState, after: LastCardState) {
  if (after.note.startsWith("Last card!")) return "lastCard";
  if (after.pile.length <= before.pile.length) return "pick";
  return POWERS[topOf(after).number] ? "power" : "card";
}

/** What people shout when a card goes down, taken from the start of the note. */
const shoutOf = (note: string) =>
  /^[A-Z][a-z ]+!/.exec(note)?.[0] ?? /I need [a-z]+(?=\.$)/.exec(note)?.[0].concat("!");

/** How long people have to say "Last card". */
const CALL_MS = 6000;
/** Characters forget sometimes too. */
const FORGETS = 0.12;

export function Play({ seats, state, commit: save }: PlayProps<LastCardState>) {
  const { turn, winner, hands, needed, owed } = state;
  // A game saved before this rule existed has nobody calling.
  const calling = state.winner === null ? (state.calling ?? null) : null;
  const commit = (next: LastCardState) => {
    const sound = soundOf(state, next);
    if (sound === "power" || sound === "lastCard") sayWords(shoutOf(next.note), sound);
    else if (!seat.bot) playSound(sound);
    if (next.pile.length > state.pile.length) setYours(!seat.bot);
    save(next);
  };
  const seat = seats[turn]!;
  const over = winner !== null;
  const people = seats.flatMap((s, i) => (s.bot ? [] : [i]));
  const alone = people.length === 1;
  /** Whose cards are open. Kept only in memory, so a refresh hides them again. */
  const [open, setOpen] = useState<number | null>(null);
  /** The cards somebody has just picked. They look at them before the phone moves on. */
  const [picked, setPicked] = useState<{ seat: number; cards: Card[] } | null>(null);
  /** Whether the top card came from somebody holding this phone. */
  const [byYou, setYours] = useState(false);
  /** An "I need" card that is waiting for a shape. */
  const [asking, setAsking] = useState<Card | null>(null);

  useEffect(() => void loadWords(), []);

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
    seat.bot && !over && calling === null ? thinkingMs(seats, 1700) : null,
    () => {
      const choice = chooseCard(state);
      commit(choice ? play(state, choice.card, choice.need) : goToMarket(state));
    },
    state,
  );

  const caller = calling === null ? undefined : seats[calling]!;
  const answer = (said: boolean) => {
    const next = call(state, said);
    if (!alone && !caller!.bot) {
      if (!said && next.winner === null) {
        setPicked({ seat: calling!, cards: next.hands[calling!]!.slice(1) });
      }
      if (!said || turn !== calling) setOpen(null);
    }
    commit(next);
  };
  useAfter(
    caller ? (caller.bot ? 800 : CALL_MS) : null,
    () => answer(!!caller?.bot && Math.random() >= FORGETS),
    state,
  );

  const top = topOf(state);
  const viewer =
    picked?.seat ?? (alone ? people[0]! : open === turn || open === calling ? open : null);
  const yours = !over && !seat.bot && viewer === turn && !picked && calling === null;

  const put = (card: Card, need: Shape | null = null) => {
    setAsking(null);
    const next = play(state, card, need);
    if (next.turn !== turn && next.calling === null) setOpen(null);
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

  const shout = shoutOf(state.note);

  return (
    <TableLayout
      seats={seats}
      big
      turn={picked?.seat ?? calling ?? turn}
      over={over}
      note={
        asking
          ? "Which shape do you need?"
          : picked
            ? `You picked ${picked.cards.length === 1 ? "this card" : `these ${picked.cards.length} cards`}.`
            : caller && !caller.bot
              ? "One card left. Say it before the time runs out!"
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
        ) : caller && !caller.bot ? (
          <Button
            className="relative min-h-16 overflow-hidden text-2xl"
            onClick={() => answer(true)}
          >
            Last card!
            <span
              aria-hidden
              className="card-hurry absolute inset-x-0 bottom-0 h-2 bg-accent"
              style={{ animationDuration: `${CALL_MS}ms` }}
            />
          </Button>
        ) : viewer === null && !over && !seat.bot && !caller ? null : (
          <Button className="min-h-14 text-lg" disabled={!yours} onClick={market}>
            <span className="min-w-0 truncate">
              {!yours && !over
                ? `${(caller ?? seat).name} is playing`
                : owed
                  ? `Pick ${owed} cards`
                  : "Go to market"}
            </span>
          </Button>
        )
      }
    >
      <div className="grid gap-2 lg:gap-3">
        <ClothTable>
          <Others seats={seats} counts={hands.map((h) => h.length)} hide={viewer} />
          <div className="flex items-center justify-center gap-7 lg:gap-14">
            <button
              type="button"
              aria-label={`The market, ${state.market.length} cards left`}
              disabled={!yours || asking !== null}
              onClick={market}
              className={`relative block rounded-lg ${yours && !options.length ? "outline-4 outline-offset-4 outline-white" : ""}`}
            >
              <MarketPile count={state.market.length} />
              <span className="absolute inset-x-0 -bottom-2 mx-auto w-fit rounded-full bg-surface px-2.5 text-sm font-bold text-ink">
                {state.market.length} left
              </span>
            </button>
            <div className="relative">
              {state.pile.slice(-5, -1).map((card) => (
                <span key={card.id} className="absolute inset-0" style={lying(card)}>
                  <CardFace card={card} className={PILE_CARD} />
                </span>
              ))}
              <div
                key={top.id}
                role="img"
                aria-label={`On the table: ${nameOf(top)}`}
                className={`relative ${byYou ? "card-from-you" : "card-from-them"}`}
              >
                <span className="block" style={lying(top)}>
                  <CardFace card={top} className={PILE_CARD} />
                </span>
              </div>
            </div>
            {needed && (
              <p className="grid justify-items-center gap-1 rounded-2xl bg-surface p-2 text-center text-sm font-bold lg:p-4">
                I need
                <svg
                  viewBox="-32 -32 64 64"
                  role="img"
                  aria-label={needed}
                  className="size-11 lg:size-16"
                >
                  <ShapeMark shape={needed} />
                </svg>
              </p>
            )}
          </div>
          {shout && (
            <p
              key={`${state.note}${state.pile.length}${state.market.length}`}
              aria-hidden
              className="card-shout pointer-events-none absolute inset-0 z-10 m-auto h-fit w-fit rounded-3xl bg-surface px-6 py-3 font-display text-3xl whitespace-nowrap text-ink shadow-xl lg:text-5xl"
            >
              {shout}
            </p>
          )}
        </ClothTable>

        {viewer !== null ? (
          <Fan cards={picked ? picked.cards : hand} label={`${seats[viewer]!.name}'s cards`}>
            {(card) => {
              const can = options.includes(card);
              return (
                <button
                  type="button"
                  disabled={!can}
                  aria-label={nameOf(card)}
                  aria-pressed={asking?.id === card.id || undefined}
                  onClick={() => tap(card)}
                  className={`block w-full rounded-lg transition-transform ${can ? "-translate-y-3 hover:-translate-y-5 focus-visible:-translate-y-5" : yours ? "cursor-default brightness-[.84]" : "cursor-default"} aria-pressed:-translate-y-6 aria-pressed:outline-4 aria-pressed:outline-ink`}
                >
                  <CardFace card={card} className={HAND_CARD} />
                </button>
              );
            }}
          </Fan>
        ) : (
          !over &&
          !seat.bot &&
          calling === null && (
            <div className="grid justify-items-center gap-3 text-center">
              <p className="font-display text-2xl leading-tight wrap-anywhere">
                Pass to {seat.name}
              </p>
              <div className="w-48">
                <HoldingPhone look={seat.look} />
              </div>
              <SlowButton
                key={turn}
                className="min-h-14 text-lg wrap-anywhere"
                onClick={() => setOpen(turn)}
              >
                I&apos;m {seat.name}, show my cards
              </SlowButton>
            </div>
          )
        )}
        {over && <p className="text-center text-lg">{withNames(state.note, seats)}</p>}
      </div>
    </TableLayout>
  );
}
