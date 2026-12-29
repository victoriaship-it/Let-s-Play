"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { pickRandom } from "@/core/random/random";
import { prompts } from "@/games/powerpoint-party/content";
import { SlideView } from "@/games/powerpoint-party/screens/SlideView";
import { slides, type Slide } from "@/games/powerpoint-party/slides";

/** Types that stay short enough for a small frame. */
const SHORT = [
  "dramatic-title",
  "fake-chart",
  "made-up-statistic",
  "expert-advice",
  "unexpected-object",
  "closing-demand",
];
const demoSlides = slides.filter((slide) => SHORT.includes(slide.type));
const demoTopics = prompts.filter((topic) => !topic.subject);

/** The real game in small: a random topic with a slide that has nothing to do with it. */
export function SlideDemo() {
  const [shown, setShown] = useState<{ topic: string; slide: Slide }>({
    topic: "How to borrow money from a friend and remain friends",
    slide: slides.find((slide) => slide.type === "unexpected-object")!,
  });
  const next = () =>
    setShown({
      topic: pickRandom(demoTopics.filter((t) => t.text !== shown.topic))!.text,
      slide: pickRandom(demoSlides.filter((s) => s.id !== shown.slide.id))!,
    });

  return (
    <section
      aria-label="Try a PowerPoint Party slide"
      className="grid min-w-0 gap-4 rounded-3xl bg-surface p-4 shadow-[0_24px_60px_-24px_rgb(106_79_207/0.45)] sm:p-6"
    >
      <div className="min-h-[4.5rem]">
        <p>Your topic</p>
        <p className="text-lg leading-snug font-bold text-balance sm:text-xl">{shown.topic}</p>
      </div>
      <div
        aria-live="polite"
        data-testid="demo-slide"
        className="@container-size h-80 overflow-hidden rounded-2xl bg-sun-pale"
      >
        <div className="grid h-full items-center p-4 [--slide-h:1cqh] [--slide-min:1cqmin] [--slide-w:1cqw]">
          <SlideView slide={shown.slide} />
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-[24ch]">Now explain it with a straight face.</p>
        <Button variant="accent" onClick={next}>
          Give me another
        </Button>
      </div>
    </section>
  );
}
