"use client";

import { useEffect } from "react";
import { Button } from "@/components/Button";
import { playTimeUp } from "@/core/sound";
import { formatTime } from "@/core/timer/timer";
import { useTimer } from "@/core/timer/useTimer";
import type { PartyProps } from "./PartyGame";
import { BackToGames } from "@/components/BackToGames";
import { SlideView } from "./SlideView";

/** Covers the whole screen. Tap the slide, use the arrow keys, or press the buttons to move. */
export function PresentScreen({ config, round, update }: PartyProps) {
  const finish = (timeUp: boolean) => update({ ...round, phase: "applause", timeUp });
  const { remainingMs, running, start, pause } = useTimer(round.settings.presentMs, {
    autoStart: true,
    saveAs: `${config.id}:present-${round.actIndex}`,
    onFinish: () => {
      playTimeUp();
      finish(true);
    },
  });

  const last = round.slideIds.length - 1;
  const slide = config.getSlide(round.slideIds[round.slideIndex]!);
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
    <main className="fixed inset-0 z-30 grid grid-rows-[auto_minmax(0,1fr)_auto] bg-paper">
      <div className="flex items-center gap-3 px-3 py-2 sm:px-4">
        <BackToGames />
        <div className="min-w-0 flex-1">
          <p className="line-clamp-3 font-display text-[clamp(1rem,1.5vw,1.5rem)] leading-tight">
            {round.topic}
          </p>
          <p className="text-sm font-bold">
            Slide {round.slideIndex + 1} of {round.slideIds.length}
          </p>
        </div>
        <p
          role="timer"
          className={`shrink-0 rounded-2xl px-4 font-display text-[clamp(1.75rem,3.2vw,2.75rem)] tabular-nums ${urgent ? "bg-ink text-paper" : "bg-surface text-primary"}`}
        >
          {formatTime(remainingMs)}
        </p>
      </div>
      <div
        data-testid="slide"
        aria-live="polite"
        className="min-h-0 cursor-pointer select-none"
        onClick={() => go(1)}
      >
        {slide && <SlideView slide={slide} />}
      </div>
      <div className="grid grid-cols-3 gap-2 p-3">
        {slide && config.cueFor && (
          <p
            data-testid="cue"
            className="col-span-3 text-center text-[clamp(1rem,1.7vw,1.75rem)] leading-tight font-bold"
          >
            {config.cueFor(slide)}
          </p>
        )}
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
