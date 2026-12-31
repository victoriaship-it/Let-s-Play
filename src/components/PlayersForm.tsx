"use client";

import { useContext, useState, type FormEvent, type ReactNode } from "react";
import {
  activePlayers,
  longestWord,
  MAX_PLAYERS,
  MIN_PLAYERS,
  NAME_PROBLEM_MESSAGES,
  type NameProblem,
} from "@/core/players/players";
import { useNight, useNightReady } from "@/core/session/store";
import type { Look, Player } from "@/core/types";
import { lookOf } from "@/core/players/looks";
import { Button } from "./Button";
import { CharacterPicker } from "./CharacterPicker";
import { Face } from "./PlayerFace";
import { StageContext } from "./Screen";

const inputStyle = "min-h-12 w-full min-w-0 rounded-2xl border-2 border-line bg-surface px-4";

/** Small and squarer than the main buttons. The invisible edge keeps it easy to tap. */
const rowButton =
  "relative min-h-9 cursor-pointer rounded-lg border border-line bg-surface px-3 text-sm font-bold after:absolute after:-inset-y-1.5 after:inset-x-0 hover:bg-accent";

/** Add, rename and remove players. Used on the Players page and before a game. */
export function PlayersForm({ minPlayers = MIN_PLAYERS }: { minPlayers?: number }) {
  const ready = useNightReady();
  const players = activePlayers(useNight((s) => s.players));
  const addPlayer = useNight((s) => s.addPlayer);
  const addNumberedPlayers = useNight((s) => s.addNumberedPlayers);
  const [name, setName] = useState("");
  const [wanted, setWanted] = useState(6);
  const [problem, setProblem] = useState<NameProblem | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = addPlayer(name);
    setProblem(result);
    if (!result) setName("");
  };

  // Numbers fill the places that are left, so the total always starts above who is here already.
  const fewest = Math.max(minPlayers, players.length + 1);
  const total = Math.max(wanted, fewest);

  return (
    <div className="grid grid-cols-1 gap-8">
      <form onSubmit={submit} className="grid gap-2" noValidate>
        <label htmlFor="name" className="font-bold">
          Player name
        </label>
        <div className="flex gap-3">
          <input
            id="name"
            className={`${inputStyle} min-h-14 text-lg`}
            value={name}
            autoComplete="off"
            aria-invalid={problem !== null}
            aria-describedby="name-problem"
            onChange={(event) => {
              setName(event.target.value);
              setProblem(null);
            }}
          />
          <Button type="submit" disabled={!ready} className="px-8! max-sm:px-6!">
            Add
          </Button>
        </div>
        <p id="name-problem" role="alert" className="font-bold empty:hidden">
          {problem && NAME_PROBLEM_MESSAGES[problem]}
        </p>
      </form>

      {ready && players.length > 0 && (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2" aria-label="Players">
          {players.map((player) => (
            <PlayerRow
              key={player.id}
              player={player}
              others={players.filter((p) => p.id !== player.id).map(lookOf)}
            />
          ))}
        </ul>
      )}

      {players.length < MAX_PLAYERS && (
        <section
          aria-labelledby="hurry"
          className="flex flex-wrap items-center gap-x-8 gap-y-4 rounded-3xl bg-accent p-5 sm:p-6"
        >
          <div className="min-w-0 flex-1 basis-60">
            <h2 id="hurry" className="text-xl leading-tight">
              In a hurry? Use numbers
            </h2>
            <p>
              {players.length ? "The rest" : "Everybody"} will be called Player 1, Player 2 and so
              on.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3 max-sm:w-full">
            <div className="flex items-center gap-2 max-sm:w-full max-sm:justify-between">
              <Step
                label="One player fewer"
                disabled={total <= fewest}
                go={() => setWanted(total - 1)}
              >
                <path d="M4 10h12" />
              </Step>
              <output
                aria-label="Number of players"
                className="min-w-28 text-center font-display text-2xl tabular-nums"
              >
                {total} players
              </output>
              <Step
                label="One player more"
                disabled={total >= MAX_PLAYERS}
                go={() => setWanted(total + 1)}
              >
                <path d="M4 10h12M10 4v12" />
              </Step>
            </div>
            <Button
              className="max-sm:w-full"
              disabled={!ready}
              onClick={() => addNumberedPlayers(total)}
            >
              Fill with numbers
            </Button>
          </div>
        </section>
      )}
    </div>
  );
}

function Step({
  label,
  disabled,
  go,
  children,
}: {
  label: string;
  disabled: boolean;
  go: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={go}
      className="grid size-12 cursor-pointer place-items-center rounded-xl bg-surface hover:bg-paper disabled:cursor-not-allowed disabled:opacity-40"
    >
      <svg
        viewBox="0 0 20 20"
        aria-hidden
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.5"
        strokeLinecap="round"
      >
        {children}
      </svg>
    </button>
  );
}

/** "Add 2 more players to start.", or null when there are enough. */
export function missingPlayers(count: number, minPlayers = MIN_PLAYERS): string | null {
  const missing = minPlayers - count;
  if (missing <= 0) return null;
  return `Add ${missing} more ${missing === 1 ? "player" : "players"} to start.`;
}

function PlayerRow({ player, others }: { player: Player; others: readonly Look[] }) {
  const changeLook = useNight((s) => s.changeLook);
  const renamePlayer = useNight((s) => s.renamePlayer);
  const removePlayer = useNight((s) => s.removePlayer);
  const onStage = useContext(StageContext) !== null;
  const [picking, setPicking] = useState(false);
  const [draft, setDraft] = useState<string | null>(null);
  const [problem, setProblem] = useState<NameProblem | null>(null);

  /** On a phone, a long word would be cut in half beside the buttons, so they move under it. */
  const longName = longestWord(player.name) > 8;

  if (draft === null) {
    return (
      <li
        className={`flex min-h-16 items-center gap-2 rounded-2xl py-2 pr-3 pl-2.5 ${longName ? "max-sm:flex-wrap max-sm:justify-end" : ""} ${onStage ? "bg-paper" : "bg-surface"}`}
      >
        <button
          type="button"
          className="relative mr-1 rounded-full"
          aria-label={`Change ${player.name}'s character`}
          onClick={() => setPicking(true)}
        >
          <Face look={lookOf(player)} className="size-14" />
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
        {picking && (
          <CharacterPicker
            name={player.name}
            look={lookOf(player)}
            others={others}
            onPick={(look) => changeLook(player.id, look)}
            onClose={() => setPicking(false)}
          />
        )}
        <span
          className={`min-w-0 flex-1 text-lg leading-tight font-bold break-words ${longName ? "max-sm:basis-[calc(100%-6rem)]" : ""}`}
        >
          {player.name}
        </span>
        <button
          type="button"
          className={rowButton}
          aria-label={`Edit ${player.name}`}
          onClick={() => setDraft(player.name)}
        >
          Edit
        </button>
        <button
          type="button"
          className={rowButton}
          aria-label={`Remove ${player.name}`}
          onClick={() => removePlayer(player.id)}
        >
          Remove
        </button>
      </li>
    );
  }

  return (
    <li>
      <form
        className="grid gap-1"
        onSubmit={(event) => {
          event.preventDefault();
          const result = renamePlayer(player.id, draft);
          setProblem(result);
          if (!result) setDraft(null);
        }}
      >
        <div className="flex gap-2">
          <input
            autoFocus
            aria-label={`New name for ${player.name}`}
            className={inputStyle}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
          />
          <Button type="submit">Save</Button>
        </div>
        {problem && (
          <p role="alert" className="font-bold">
            {NAME_PROBLEM_MESSAGES[problem]}
          </p>
        )}
      </form>
    </li>
  );
}
