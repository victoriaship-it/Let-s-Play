"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { CharacterPicker } from "@/components/CharacterPicker";
import { Face } from "@/components/PlayerFace";
import { Actions, Screen } from "@/components/Screen";
import { lookOf, pickLook } from "@/core/players/looks";
import { activePlayers, cleanName, MAX_NAME_LENGTH } from "@/core/players/players";
import { useNight } from "@/core/session/store";
import type { Face as FaceId, Look, Seat, Table } from "@/core/types";
import type { BoardDefinition } from "./board";

/** What each character is called when it plays by itself. */
export const CHARACTER_NAMES: Record<FaceId, string> = {
  tolu: "Tolu",
  bayo: "Bayo",
  chidinma: "Chidinma",
  sola: "Sola",
  emeka: "Emeka",
  halima: "Halima",
  kunle: "Grandpa",
  ngozi: "Ngozi",
  musa: "Musa",
  kemi: "Kemi",
  dayo: "Dayo",
  mama: "Grandma",
};

type Place = { name: string; look: Look };

/** Blank names become "Player 2", and two people with one name are told apart. */
export function seatNames(names: readonly string[]): string[] {
  const used: string[] = [];
  for (const [i, typed] of names.entries()) {
    const wanted = cleanName(typed) || `Player ${i + 1}`;
    let name = wanted;
    for (let n = 2; used.includes(name.toLowerCase()); n++) name = `${wanted} ${n}`;
    used.push(name.toLowerCase());
    names = names.with(i, name);
  }
  return [...names];
}

export function Setup({
  definition: { maxSeats, quick: speed },
  last,
  onStart,
}: {
  definition: BoardDefinition;
  /** Who played before, if they are only changing something. */
  last?: Table;
  onStart: (seats: Seat[], quick: boolean) => void;
}) {
  const players = activePlayers(useNight((s) => s.players));
  const lastPeople = last?.seats.filter((seat) => !seat.bot) ?? [];
  const [count, setCount] = useState(lastPeople.length || 1);
  const [quick, setQuick] = useState(last?.quick ?? false);
  const [places, setPlaces] = useState<Place[]>(() => {
    const known: Place[] = lastPeople.length
      ? lastPeople
      : players.slice(0, maxSeats).map((p) => ({ name: p.name, look: lookOf(p) }));
    const all = [...known];
    while (all.length < maxSeats) all.push({ name: "", look: pickLook(all.map((p) => p.look)) });
    return all;
  });
  const [bot, setBot] = useState<Look>(
    () => last?.seats.find((seat) => seat.bot)?.look ?? pickLook(places.map((place) => place.look)),
  );
  const [picking, setPicking] = useState<number | "bot" | null>(null);

  const people = places.slice(0, count);
  const alone = count === 1;
  const botName = CHARACTER_NAMES[bot.face];
  const looks = alone ? [people[0]!.look, bot] : people.map((p) => p.look);
  const change = (i: number, part: Partial<Place>) =>
    setPlaces(places.with(i, { ...places[i]!, ...part }));

  const start = () => {
    const names = seatNames(
      alone ? [people[0]!.name || "You", botName] : people.map((p) => p.name),
    );
    onStart(
      names.map((name, i) => ({ name, look: looks[i]!, bot: alone && i === 1 })),
      quick,
    );
  };

  const picked = picking === null ? null : picking === "bot" ? 1 : picking;
  return (
    <Screen title="How many of you are playing?">
      <div
        role="group"
        aria-label="How many"
        className={`grid gap-2 sm:gap-3 ${maxSeats === 2 ? "grid-cols-2" : "grid-cols-4"}`}
      >
        {Array.from({ length: maxSeats }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            aria-pressed={n === count}
            onClick={() => setCount(n)}
            className="min-h-16 rounded-2xl bg-paper font-display text-lg leading-tight hover:bg-accent aria-pressed:bg-primary aria-pressed:text-white sm:text-2xl"
          >
            {n === 1 ? "Just me" : n}
          </button>
        ))}
      </div>

      <ul aria-label="Who is playing" className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
        {people.map((place, i) => (
          <li key={i} className="flex items-center gap-3 rounded-2xl bg-paper p-2.5 pr-3">
            <ChangeFace
              label={`Change the character of player ${i + 1}`}
              look={place.look}
              onClick={() => setPicking(i)}
            />
            <input
              aria-label={alone ? "Your name" : `Name of player ${i + 1}`}
              placeholder={alone ? "You" : `Player ${i + 1}`}
              value={place.name}
              maxLength={MAX_NAME_LENGTH}
              autoComplete="off"
              onChange={(event) => change(i, { name: event.target.value })}
              className="min-h-12 w-full min-w-0 rounded-xl border-2 border-line bg-surface px-3 text-lg font-bold placeholder:font-normal placeholder:text-ink/70"
            />
          </li>
        ))}
        {alone && (
          <li className="flex items-center gap-3 rounded-2xl bg-paper p-2.5 pr-4">
            <ChangeFace
              label="Change who plays against you"
              look={bot}
              mood="smug"
              onClick={() => setPicking("bot")}
            />
            <span className="min-w-0">
              <span className="block text-lg leading-tight font-bold">{botName}</span>
              Plays against you
            </span>
          </li>
        )}
      </ul>

      {speed && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <span className="font-bold">{speed.question}</span>
          <div role="group" aria-label={speed.question} className="flex gap-2">
            {[false, true].map((value) => (
              <button
                key={String(value)}
                type="button"
                aria-pressed={quick === value}
                onClick={() => setQuick(value)}
                className="min-h-11 rounded-xl bg-paper px-4 font-bold hover:bg-accent aria-pressed:bg-primary aria-pressed:text-white"
              >
                {value ? speed.quick : speed.full}
              </button>
            ))}
          </div>
        </div>
      )}

      <Actions>
        <Button onClick={start}>Start the game</Button>
      </Actions>

      {picked !== null && (
        <CharacterPicker
          name={
            picking === "bot"
              ? botName
              : cleanName(places[picked]!.name) || (alone ? "You" : `Player ${picked + 1}`)
          }
          look={looks[picked]!}
          others={looks.filter((_, i) => i !== picked)}
          onPick={(look) => (picking === "bot" ? setBot(look) : change(picked, { look }))}
          onClose={() => setPicking(null)}
        />
      )}
    </Screen>
  );
}

function ChangeFace({
  label,
  look,
  mood,
  onClick,
}: {
  label: string;
  look: Look;
  mood?: "smug";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="relative mr-1 shrink-0 rounded-full"
    >
      <Face look={look} mood={mood} className="size-15" />
      <span
        aria-hidden
        className="absolute -right-1 -bottom-1 grid size-6 place-items-center rounded-full bg-primary text-white"
      >
        <svg
          viewBox="0 0 20 20"
          className="size-3.5"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4 8a6.500 6.500 0 0 1 11.500-2.500L17 7M17 3v4h-4M16 12a6.500 6.500 0 0 1-11.500 2.500L3 13M3 17v-4h4" />
        </svg>
      </span>
    </button>
  );
}
