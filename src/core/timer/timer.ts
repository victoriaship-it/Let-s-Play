/**
 * A running timer stores when it ends, not how much is left, so it stays right
 * when the browser slows down or suspends the page.
 */
export type TimerState =
  | { status: "paused"; durationMs: number; remainingMs: number }
  | { status: "running"; durationMs: number; endsAt: number };

export const createTimer = (durationMs: number): TimerState => ({
  status: "paused",
  durationMs,
  remainingMs: durationMs,
});

export const getRemaining = (timer: TimerState, now: number): number =>
  timer.status === "paused" ? timer.remainingMs : Math.max(0, timer.endsAt - now);

export const isFinished = (timer: TimerState, now: number) => getRemaining(timer, now) === 0;

export const startTimer = (timer: TimerState, now: number): TimerState =>
  timer.status === "running" || timer.remainingMs === 0
    ? timer
    : { status: "running", durationMs: timer.durationMs, endsAt: now + timer.remainingMs };

export const pauseTimer = (timer: TimerState, now: number): TimerState =>
  timer.status === "paused"
    ? timer
    : { status: "paused", durationMs: timer.durationMs, remainingMs: getRemaining(timer, now) };

export const restartTimer = (timer: TimerState): TimerState => createTimer(timer.durationMs);

export function formatTime(ms: number): string {
  const seconds = Math.ceil(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}
