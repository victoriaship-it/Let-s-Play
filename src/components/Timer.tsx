"use client";

import { playTimeUp } from "@/core/sound";
import { formatTime } from "@/core/timer/timer";
import { useTimer } from "@/core/timer/useTimer";
import { Button } from "./Button";
import { PlayerFace } from "./PlayerFace";

/** Buzzes when the time is up. Give it a `key` that changes each turn, so a new turn starts with a fresh timer. */
export function Timer({
  durationMs,
  label,
  autoStart,
  saveAs,
  playerId,
}: {
  durationMs: number;
  label: string;
  autoStart?: boolean;
  /** See useTimer. */
  saveAs?: string;
  /** Whose time it is. Their character starts to sweat when it is nearly up. */
  playerId?: string;
}) {
  const { remainingMs, running, finished, start, pause, restart } = useTimer(durationMs, {
    onFinish: playTimeUp,
    autoStart,
    saveAs,
  });
  return (
    <section
      aria-label={label}
      className={`flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-3xl px-5 py-4 sm:px-7 ${finished ? "bg-ink text-white" : "bg-paper"}`}
    >
      <div className="flex min-w-0 items-center gap-4">
        {playerId && (
          <PlayerFace
            playerId={playerId}
            mood={remainingMs <= 10_000 ? "worried" : "smile"}
            className="size-16 sm:size-20"
          />
        )}
        <div>
          <p className="font-bold">{finished ? "Time up!" : label}</p>
          <p role="timer" className="font-display text-6xl leading-tight tabular-nums sm:text-7xl">
            {formatTime(remainingMs)}
          </p>
          <p aria-live="assertive" className="sr-only">
            {finished ? "The time has finished." : ""}
          </p>
        </div>
      </div>
      <div className="flex gap-2">
        {!finished && (
          <Button variant={running ? "secondary" : "primary"} onClick={running ? pause : start}>
            {running ? "Pause" : remainingMs < durationMs ? "Resume" : "Start"}
          </Button>
        )}
        <Button variant="secondary" onClick={restart}>
          Restart
        </Button>
      </div>
    </section>
  );
}
