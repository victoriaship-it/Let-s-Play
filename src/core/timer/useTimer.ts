"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useNight } from "../session/store";
import { playSound } from "../sound";
import {
  createTimer,
  getRemaining,
  pauseTimer,
  restartTimer,
  startTimer,
  type TimerState,
} from "./timer";

/** The clock can be heard for this many seconds before it runs out. */
const TICKS = 3;

export function useTimer(
  durationMs: number,
  {
    onFinish,
    autoStart = false,
    sound = true,
    saveAs,
  }: {
    onFinish?: () => void;
    autoStart?: boolean;
    sound?: boolean;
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
    let heard = Infinity;
    const tick = () => {
      const left = getRemaining(timer, Date.now());
      const second = Math.ceil(left / 1000);
      if (sound && second > 0 && second <= TICKS && second < heard) playSound("tick");
      heard = second;
      setRemainingMs(left);
      if (left === 0) {
        clearInterval(interval);
        setTimer(pauseTimer(timer, Date.now()));
        if (sound) playSound("timeUp");
        onFinishRef.current?.();
      }
    };
    const interval = setInterval(tick, 200);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(interval);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [timer, sound]);

  return {
    remainingMs,
    running: timer.status === "running",
    finished: remainingMs === 0,
    start: () => apply(startTimer(timer, Date.now())),
    pause: () => apply(pauseTimer(timer, Date.now())),
    restart: () => apply(restartTimer(timer)),
  };
}
