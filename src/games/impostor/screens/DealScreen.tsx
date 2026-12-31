"use client";

import { PassTo } from "@/games/turns/PassTo";
import { getRoleView } from "../rules";
import type { RoundProps } from "./PlayScreen";

/** One person's turn with the device. */
export function DealScreen({ round, nameOf, update }: RoundProps) {
  const playerId = round.playerIds[round.dealt]!;
  const isLast = round.dealt === round.playerIds.length - 1;
  const view = getRoleView(playerId, round.impostorIds, round.secret);

  return (
    <PassTo
      playerId={playerId}
      name={nameOf(playerId)}
      hint={`${round.dealt + 1} of ${round.playerIds.length}.`}
      done={isLast ? "Hide it. Everyone is ready" : "Hide it, next person"}
      onDone={() => update({ ...round, dealt: round.dealt + 1, phase: isLast ? "clues" : "deal" })}
    >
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
    </PassTo>
  );
}
