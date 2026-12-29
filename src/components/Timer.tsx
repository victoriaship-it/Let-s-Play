"use client";

import { formatTime } from "@/core/timer/timer";
import { useTimer } from "@/core/timer/useTimer";
import { Button } from "./Button";

/** Give it a `key` that changes each turn, so a new turn starts with a fresh timer. */
export function Timer({
  durationMs,
  label,
  onFinish,
  autoStart,
}: {
  durationMs: number;
  label: string;
  onFinish?: () => void;
  autoStart?: boolean;
}) {
  const { remainingMs, running, finished, start, pause, restart } = useTimer(durationMs, {
    onFinish,
    autoStart,
  });
  return (
    <section
      aria-label={label}
      className={`rounded-2xl p-6 text-center ${finished ? "bg-ink text-paper" : "bg-surface"}`}
    >
      <p className="font-bold">{label}</p>
      <p
        role="timer"
        className={`text-8xl font-black sm:text-9xl ${finished ? "" : "text-primary"}`}
      >
        {formatTime(remainingMs)}
      </p>
      <p aria-live="assertive" className="min-h-8 text-xl font-bold">
        {finished ? "Time up!" : ""}
      </p>
      <div className="mt-2 flex justify-center gap-3">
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
