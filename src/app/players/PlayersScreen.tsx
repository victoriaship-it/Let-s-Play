"use client";

import { useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/Button";
import { Screen } from "@/components/Screen";
import {
  activePlayers,
  MAX_PLAYERS,
  MIN_PLAYERS,
  NAME_PROBLEM_MESSAGES,
  type NameProblem,
} from "@/core/players/players";
import { useNight, useNightReady } from "@/core/session/store";
import type { Player } from "@/core/types";

const inputStyle = "min-h-12 w-full min-w-0 rounded-2xl border-2 border-line bg-surface px-4";

export function PlayersScreen() {
  const ready = useNightReady();
  const players = activePlayers(useNight((s) => s.players));
  const addPlayer = useNight((s) => s.addPlayer);
  const addNumberedPlayers = useNight((s) => s.addNumberedPlayers);
  const [name, setName] = useState("");
  const [total, setTotal] = useState(6);
  const [problem, setProblem] = useState<NameProblem | null>(null);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const result = addPlayer(name);
    setProblem(result);
    if (!result) setName("");
  };

  const missing = MIN_PLAYERS - players.length;

  return (
    <Screen title="Who is playing?">
      <form onSubmit={submit} className="grid gap-2" noValidate>
        <label htmlFor="name" className="font-bold">
          Player name
        </label>
        <div className="flex gap-2">
          <input
            id="name"
            className={inputStyle}
            value={name}
            autoComplete="off"
            aria-invalid={problem !== null}
            aria-describedby="name-problem"
            onChange={(event) => {
              setName(event.target.value);
              setProblem(null);
            }}
          />
          <Button type="submit" disabled={!ready}>
            Add
          </Button>
        </div>
        <p id="name-problem" role="alert" className="min-h-6 font-bold">
          {problem && NAME_PROBLEM_MESSAGES[problem]}
        </p>
      </form>

      <div className="flex flex-wrap items-end gap-2">
        <label className="grid gap-1 font-bold">
          In a hurry? Number them
          <select
            className={inputStyle}
            value={total}
            onChange={(event) => setTotal(Number(event.target.value))}
          >
            {Array.from({ length: MAX_PLAYERS - MIN_PLAYERS + 1 }, (_, i) => i + MIN_PLAYERS).map(
              (n) => (
                <option key={n} value={n}>
                  {n} players
                </option>
              ),
            )}
          </select>
        </label>
        <Button variant="secondary" disabled={!ready} onClick={() => addNumberedPlayers(total)}>
          Fill with numbers
        </Button>
      </div>

      <ul className="grid grid-cols-1 gap-2" aria-label="Players">
        {ready && players.map((player) => <PlayerRow key={player.id} player={player} />)}
      </ul>

      {ready && missing > 0 ? (
        <p className="font-bold">
          Add {missing} more {missing === 1 ? "player" : "players"} to start.
        </p>
      ) : (
        <ButtonLink href="/games">Choose a game</ButtonLink>
      )}
    </Screen>
  );
}

function PlayerRow({ player }: { player: Player }) {
  const renamePlayer = useNight((s) => s.renamePlayer);
  const removePlayer = useNight((s) => s.removePlayer);
  const [draft, setDraft] = useState<string | null>(null);
  const [problem, setProblem] = useState<NameProblem | null>(null);

  if (draft === null) {
    return (
      <li className="flex items-center gap-2 rounded-2xl bg-surface p-2 pl-4">
        <span className="min-w-0 flex-1 truncate text-lg font-bold">{player.name}</span>
        <Button
          variant="secondary"
          className="px-3!"
          aria-label={`Edit ${player.name}`}
          onClick={() => setDraft(player.name)}
        >
          Edit
        </Button>
        <Button
          variant="secondary"
          className="px-3!"
          aria-label={`Remove ${player.name}`}
          onClick={() => removePlayer(player.id)}
        >
          Remove
        </Button>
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
