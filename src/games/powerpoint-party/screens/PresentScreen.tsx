"use client";

import { useEffect } from "react";
import { Button } from "@/components/Button";
import { Cloth } from "@/components/Cloth";
import { formatTime } from "@/core/timer/timer";
import { useTimer } from "@/core/timer/useTimer";
import { getSlide } from "../slides";
import type { PartyProps } from "./PlayScreen";
import { SlideView } from "./SlideView";

/** Covers the whole screen. Tap the slide, use the arrow keys, or press the buttons to move. */
export function PresentScreen({ round, update }: PartyProps) {
  const finish = (timeUp: boolean) => update({ ...round, phase: "applause", timeUp });
  const { remainingMs, running, start, pause } = useTimer(round.settings.presentMs, {
    autoStart: true,
    onFinish: () => finish(true),
  });

  const last = round.slideIds.length - 1;
  const slide = getSlide(round.slideIds[round.slideIndex]!);
  const go = (by: number) => {
    const slideIndex = Math.min(last, Math.max(0, round.slideIndex + by));
    if (slideIndex !== round.slideIndex) update({ ...round, slideIndex });
  };

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight" || event.key === "PageDown") go(1);
      if (event.key === "ArrowLeft" || event.key === "PageUp") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const urgent = remainingMs <= 10_000;
  return (
    <main className="fixed inset-0 z-10 grid grid-rows-[auto_auto_1fr_auto] bg-accent">
      <Cloth name="powerpoint-party" className="h-3 sm:h-6 [@media(max-height:480px)]:h-0" />
      <div className="flex items-center justify-between gap-4 px-4 py-2">
        <div className="min-w-0">
          <p className="line-clamp-2 text-[clamp(1rem,1.8vw,1.75rem)] leading-tight font-black">
            {round.topic}
          </p>
          <p className="text-sm font-bold">
            Slide {round.slideIndex + 1} of {round.slideIds.length}
          </p>
        </div>
        <p
          role="timer"
          className={`shrink-0 rounded-md px-4 text-[clamp(2rem,5vw,4rem)] font-black tabular-nums ${urgent ? "bg-ink text-paper" : "bg-surface"}`}
        >
          {formatTime(remainingMs)}
        </p>
      </div>
      <div
        data-testid="slide"
        aria-live="polite"
        className="grid cursor-pointer items-center overflow-y-auto px-4 py-2 select-none"
        onClick={() => go(1)}
      >
        {slide && <SlideView slide={slide} />}
      </div>
      <div className="grid grid-cols-3 gap-2 p-3">
        <Button variant="secondary" disabled={round.slideIndex === 0} onClick={() => go(-1)}>
          Back
        </Button>
        <Button variant="secondary" onClick={running ? pause : start}>
          {running ? "Pause" : "Resume"}
        </Button>
        {round.slideIndex < last ? (
          <Button onClick={() => go(1)}>Next</Button>
        ) : (
          <Button onClick={() => finish(false)}>Finish</Button>
        )}
      </div>
    </main>
  );
}
