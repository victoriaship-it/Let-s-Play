"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useNight } from "../session/store";
import {
  createTimer,
  getRemaining,
  pauseTimer,
  restartTimer,
  startTimer,
  type TimerState,
} from "./timer";

export function useTimer(
  durationMs: number,
  {
    onFinish,
    autoStart = false,
    saveAs,
  }: {
    onFinish?: () => void;
    autoStart?: boolean;
    /**
     * "game-id:turn". Keeps the time with the round, so leaving or refreshing never gives anybody
     * a fresh clock. It must be different for every turn.
     */
    saveAs?: string;
  } = {},
) {
  const [timer, setTimer] = useState<TimerState>(() => {
    const saved = saveAs ? useNight.getState().currentGame?.timer : undefined;
    if (saved && saved.key === saveAs && saved.timer.durationMs === durationMs) {
      return saved.resume ? startTimer(saved.timer, Date.now()) : saved.timer;
    }
    return autoStart ? startTimer(createTimer(durationMs), Date.now()) : createTimer(durationMs);
  });
  const [remainingMs, setRemainingMs] = useState(() => getRemaining(timer, Date.now()));
  const onFinishRef = useRef(onFinish);
  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  // A refresh leaves the clock running. Going to another page stops it until they come back.
  useEffect(() => {
    if (!saveAs) return;
    const { saveTimer } = useNight.getState();
    saveTimer({ key: saveAs, timer, resume: false });
    return () => {
      if (timer.status === "paused") return;
      const { durationMs: whole } = timer;
      // Never quite zero, so a clock that ran out still finishes its turn on the way back.
      const left = Math.max(1, getRemaining(timer, Date.now()));
      saveTimer({
        key: saveAs,
        timer: { status: "paused", durationMs: whole, remainingMs: left },
        resume: true,
      });
    };
  }, [timer, saveAs]);

  const apply = useCallback((next: TimerState) => {
    setTimer(next);
    setRemainingMs(getRemaining(next, Date.now()));
  }, []);

  useEffect(() => {
    if (timer.status !== "running") return;
    const tick = () => {
      const left = getRemaining(timer, Date.now());
      setRemainingMs(left);
      if (left === 0) {
        clearInterval(interval);
        setTimer(pauseTimer(timer, Date.now()));
        onFinishRef.current?.();
      }
    };
    const interval = setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [timer]);

  return {
    remainingMs,
    running: timer.status === "running",
    finished: remainingMs === 0,
    start: () => apply(startTimer(timer, Date.now())),
    pause: () => apply(pauseTimer(timer, Date.now())),
    restart: () => apply(restartTimer(timer)),
  };
}
