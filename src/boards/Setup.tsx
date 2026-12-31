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
  const lastBots = last?.seats.flatMap((seat) => (seat.bot ? [seat.look] : [])) ?? [];
  const [botLooks, setBotLooks] = useState<Look[]>(() => {
    const all = [...lastBots];
    while (all.length < maxSeats - 1) {
      all.push(pickLook([...places.map((place) => place.look), ...all]));
    }
    return all;
  });
  const [wanted, setWanted] = useState(lastBots.length);
  /** The seat whose character is being changed. The characters sit after the people. */
  const [picking, setPicking] = useState<number | null>(null);

  const people = places.slice(0, count);
  const alone = count === 1;
  // Somebody alone needs at least one character to play against.
  const fewest = alone ? 1 : 0;
  const most = maxSeats - count;
  const bots = botLooks.slice(0, Math.min(most, Math.max(fewest, wanted)));
  const looks = [...people.map((p) => p.look), ...bots];
  const change = (i: number, part: Partial<Place>) =>
    setPlaces(places.with(i, { ...places[i]!, ...part }));

  const start = () => {
    const names = seatNames(
      looks.map((look, i) =>
        i >= count ? CHARACTER_NAMES[look.face] : people[i]!.name || (alone ? "You" : ""),
      ),
    );
    onStart(
      names.map((name, i) => ({ name, look: looks[i]!, bot: i >= count })),
      quick,
    );
  };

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

      {most > fewest && (
        <Options
          legend="Characters playing too"
          options={Array.from({ length: most - fewest + 1 }, (_, i) => fewest + i)}
          value={bots.length}
          labelOf={(n) => (n ? String(n) : "None")}
          nameOf={(n) => `${n || "No"} ${n === 1 ? "character" : "characters"}`}
          onChange={setWanted}
        />
      )}

      {speed && (
        <Options
          legend={speed.question}
          options={[false, true]}
          value={quick}
          labelOf={(value) => (value ? speed.quick : speed.full)}
          onChange={setQuick}
        />
      )}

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
        {bots.map((look, i) => (
          <li key={`bot-${i}`} className="flex items-center gap-3 rounded-2xl bg-paper p-2.5 pr-4">
            <ChangeFace
              label={bots.length === 1 ? "Change the other player" : `Change character ${i + 1}`}
              look={look}
              mood="smug"
              onClick={() => setPicking(count + i)}
            />
            <span className="min-w-0">
              <span className="block text-lg leading-tight font-bold">
                {CHARACTER_NAMES[look.face]}
              </span>
              Plays against you
            </span>
          </li>
        ))}
      </ul>

      <Actions>
        <Button onClick={start}>Start the game</Button>
      </Actions>

      {picking !== null && (
        <CharacterPicker
          name={
            picking >= count
              ? CHARACTER_NAMES[looks[picking]!.face]
              : cleanName(places[picking]!.name) || (alone ? "You" : `Player ${picking + 1}`)
          }
          look={looks[picking]!}
          others={looks.filter((_, i) => i !== picking)}
          onPick={(look) =>
            picking >= count
              ? setBotLooks(botLooks.with(picking - count, look))
              : change(picking, { look })
          }
          onClose={() => setPicking(null)}
        />
      )}
    </Screen>
  );
}

/** A small row of choices with its question beside it. */
function Options<T extends number | boolean>({
  legend,
  options,
  value,
  labelOf,
  nameOf,
  onChange,
}: {
  legend: string;
  options: readonly T[];
  value: T;
  labelOf: (option: T) => string;
  /** For screen readers, when the label is only a number. */
  nameOf?: (option: T) => string;
  onChange: (option: T) => void;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <span className="font-bold">{legend}</span>
      <div role="group" aria-label={legend} className="flex gap-2">
        {options.map((option) => (
          <button
            key={String(option)}
            type="button"
            aria-label={nameOf?.(option)}
            aria-pressed={option === value}
            onClick={() => onChange(option)}
            className="min-h-11 rounded-xl bg-paper px-4 font-bold hover:bg-accent aria-pressed:bg-primary aria-pressed:text-white"
          >
            {labelOf(option)}
          </button>
        ))}
      </div>
    </div>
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
