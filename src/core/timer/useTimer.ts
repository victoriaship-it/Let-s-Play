"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
  { onFinish, autoStart = false }: { onFinish?: () => void; autoStart?: boolean } = {},
) {
  const [timer, setTimer] = useState<TimerState>(() =>
    autoStart ? startTimer(createTimer(durationMs), Date.now()) : createTimer(durationMs),
  );
  const [remainingMs, setRemainingMs] = useState(durationMs);
  const onFinishRef = useRef(onFinish);
  useEffect(() => {
    onFinishRef.current = onFinish;
  });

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
