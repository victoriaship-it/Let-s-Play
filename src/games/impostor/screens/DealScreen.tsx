"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Actions, Screen } from "@/components/Screen";
import { PassPicture } from "@/components/PassPicture";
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
        <p className="text-lg">
          {round.dealt + 1} of {round.playerIds.length}. Everybody else, look away.
        </p>
        <PassPicture />
        <Actions>
          <Button className="wrap-anywhere" onClick={() => setReady(true)}>
            I&apos;m {name}
          </Button>
        </Actions>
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
            <p className="text-base font-bold">Category: {view.category}</p>
            <p className="text-base font-bold">
              You don&apos;t know the word. Listen well, then talk like you do.
            </p>
          </div>
        ) : (
          <div className="grid gap-2">
            <p className="text-base font-bold">The word is</p>
            <p className="break-words">{view.word}</p>
            <p className="text-base font-bold">Category: {view.category}</p>
          </div>
        )}
      </SecretReveal>
      <Actions>
        <Button
          disabled={!seen}
          onClick={() =>
            update({ ...round, dealt: round.dealt + 1, phase: isLast ? "clues" : "deal" })
          }
        >
          {!seen ? "Check your role first" : isLast ? "Everyone is ready" : "Got it, next person"}
        </Button>
      </Actions>
    </Screen>
  );
}
