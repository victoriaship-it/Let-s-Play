"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/Button";
import { Scoreboard } from "@/components/Scoreboard";
import { Actions, Screen } from "@/components/Screen";
import { getStandings, lastChange, type Standing } from "@/core/scoring/scoring";
import { useNight, useNightReady } from "@/core/session/store";

export function LeaderboardScreen() {
  const ready = useNightReady();
  const players = useNight((s) => s.players);
  const events = useNight((s) => s.scoreEvents);
  const [editing, setEditing] = useState(false);
  const [undoing, setUndoing] = useState(false);
  const standings = getStandings(players, events);

  if (!ready) return <Screen title="Scores">{null}</Screen>;
  if (standings.length === 0) {
    return (
      <Screen title="Scores">
        <p className="text-lg">Nobody is on the board yet.</p>
        <Actions>
          <ButtonLink href="/players">Add players</ButtonLink>
        </Actions>
      </Screen>
    );
  }

  return (
    <Screen title="Scores">
      {editing ? (
        <ul className="grid gap-2" aria-label="Edit scores">
          {standings.map((standing) => (
            <ScoreEditor key={standing.player.id} standing={standing} />
          ))}
        </ul>
      ) : (
        <Scoreboard standings={standings} />
      )}
      <div className="flex flex-wrap gap-3">
        <Button variant="secondary" onClick={() => setEditing(!editing)}>
          {editing ? "Done" : "Correct a score"}
        </Button>
        <Button
          variant="secondary"
          disabled={events.length === 0 || undoing}
          onClick={() => setUndoing(true)}
        >
          Undo last change
        </Button>
      </div>
      {undoing && events.length > 0 ? (
        // The bottom buttons would cover the question on a phone.
        <UndoLast onClose={() => setUndoing(false)} />
      ) : (
        <>
          <Actions>
            <ButtonLink href="/games">Choose a game</ButtonLink>
            <ButtonLink href="/awards" variant="secondary">
              End the night
            </ButtonLink>
          </Actions>
          <NewNight />
        </>
      )}
    </Screen>
  );
}

/** Says exactly what will be taken back, because it can't be put back afterwards. */
function UndoLast({ onClose }: { onClose: () => void }) {
  const players = useNight((s) => s.players);
  const events = useNight((s) => s.scoreEvents);
  const undoLastScore = useNight((s) => s.undoLastScore);
  return (
    <section
      role="alertdialog"
      aria-labelledby="undo-title"
      className="grid max-w-xl gap-3 rounded-3xl bg-accent p-5"
    >
      <h2 id="undo-title" className="text-xl font-black">
        Take this back?
      </h2>
      <ul className="grid gap-1" aria-label="Points to take back">
        {lastChange(events).map(({ playerId, points, reasons }) => (
          <li key={playerId} className="wrap-anywhere">
            <span className="font-bold">
              {players.find((p) => p.id === playerId)?.name ?? "Someone"} {points > 0 ? "+" : "−"}
              {Math.abs(points)}
            </span>{" "}
            {reasons.join(", ")}
          </li>
        ))}
      </ul>
      <Button autoFocus variant="secondary" onClick={onClose}>
        No, leave it
      </Button>
      <Button
        onClick={() => {
          undoLastScore();
          onClose();
        }}
      >
        Yes, take it back
      </Button>
    </section>
  );
}

function ScoreEditor({ standing: { player, points } }: { standing: Standing }) {
  const correctScore = useNight((s) => s.correctScore);
  const step = (by: number) => correctScore(player.id, points + by);
  return (
    <li className="flex items-center gap-2 rounded-2xl bg-surface p-2 pl-4">
      <span className="min-w-0 flex-1 truncate font-bold">{player.name}</span>
      <Button
        variant="secondary"
        aria-label={`Take 1 from ${player.name}`}
        onClick={() => step(-1)}
      >
        −
      </Button>
      <output className="w-10 text-center font-bold tabular-nums">{points}</output>
      <Button variant="secondary" aria-label={`Give 1 to ${player.name}`} onClick={() => step(1)}>
        +
      </Button>
    </li>
  );
}

function NewNight() {
  const startNewNight = useNight((s) => s.startNewNight);
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <Button
        variant="secondary"
        className="justify-self-start self-start"
        onClick={() => setConfirming(true)}
      >
        Start a new night
      </Button>
    );
  }
  const finish = (keepPlayers: boolean) => {
    startNewNight(keepPlayers);
    setConfirming(false);
  };
  return (
    <section
      role="alertdialog"
      aria-labelledby="new-night-title"
      className="grid max-w-xl gap-3 rounded-3xl bg-accent p-5"
    >
      <h2 id="new-night-title" className="text-xl font-black">
        This clears every score. Are you sure?
      </h2>
      <Button autoFocus variant="secondary" onClick={() => setConfirming(false)}>
        No, keep the scores
      </Button>
      <Button onClick={() => finish(true)}>Clear scores, keep the names</Button>
      <Button onClick={() => finish(false)}>Clear scores and names</Button>
    </section>
  );
}
