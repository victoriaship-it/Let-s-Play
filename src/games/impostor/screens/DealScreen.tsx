"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Screen } from "@/components/Screen";
import { SecretReveal } from "@/components/SecretReveal";
import { getRoleView } from "../rules";
import type { RoundProps } from "./PlayScreen";

/**
 * One person's turn with the device. Whether they are ready or have looked is kept only in
 * memory, so a refresh always goes back to "Pass to [name]".
 */
export function DealScreen({ round, nameOf, update }: RoundProps) {
  const [ready, setReady] = useState(false);
  const [seen, setSeen] = useState(false);
  const playerId = round.playerIds[round.dealt]!;
  const name = nameOf(playerId);
  const isLast = round.dealt === round.playerIds.length - 1;

  if (!ready) {
    return (
      <Screen title={`Pass to ${name}`}>
        <p className="text-xl">
          {round.dealt + 1} of {round.playerIds.length}. Everybody else, look away.
        </p>
        <Button className="min-h-20 text-xl wrap-anywhere" onClick={() => setReady(true)}>
          I&apos;m {name}
        </Button>
      </Screen>
    );
  }

  const view = getRoleView(playerId, round.impostorIds, round.secret);
  return (
    <Screen title={name}>
      <SecretReveal onSeen={() => setSeen(true)}>
        {view.role === "impostor" ? (
          <div className="grid gap-2">
            <p>You are the impostor</p>
            <p className="text-lg font-bold">Category: {view.category}</p>
            <p className="text-lg font-bold">
              You don&apos;t know the word. Listen well, then talk like you do.
            </p>
          </div>
        ) : (
          <div className="grid gap-2">
            <p className="text-lg font-bold">The word is</p>
            <p className="break-words">{view.word}</p>
            <p className="text-lg font-bold">Category: {view.category}</p>
          </div>
        )}
      </SecretReveal>
      <Button
        className="min-h-16 text-xl"
        disabled={!seen}
        onClick={() =>
          update({ ...round, dealt: round.dealt + 1, phase: isLast ? "clues" : "deal" })
        }
      >
        {!seen ? "Check your role first" : isLast ? "Everyone is ready" : "Got it, next person"}
      </Button>
    </Screen>
  );
}
