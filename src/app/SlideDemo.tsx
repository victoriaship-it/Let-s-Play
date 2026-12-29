"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import { Person } from "@/components/art/Person";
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
const demoSlides = slides.filter(
  // Pie charts carry a list under them on a phone, which is too tall for the small frame.
  (slide) => SHORT.includes(slide.type) && !(slide.type === "fake-chart" && slide.chart === "pie"),
);
const demoTopics = prompts.filter((topic) => !topic.subject);

/** The real game in small: a random topic with a slide that has nothing to do with it. */
export function SlideDemo() {
  const [shown, setShown] = useState<{ topic: string; slide: Slide }>({
    topic: "How to borrow money from a friend and remain friends",
    slide: slides.find((slide) => slide.type === "fake-chart")!,
  });
  const next = () =>
    setShown({
      topic: pickRandom(demoTopics.filter((t) => t.text !== shown.topic))!.text,
      slide: pickRandom(demoSlides.filter((s) => s.id !== shown.slide.id))!,
    });

  return (
    <section aria-label="Try a PowerPoint Party slide" className="min-w-0">
      <Button variant="secondary" onClick={next} className="mb-5">
        Give me another
      </Button>
      <div className="grid min-w-0 sm:grid-cols-[1fr_11rem] sm:items-end">
        <div className="min-w-0 rounded-[1.75rem] bg-primary p-3 sm:p-4">
          <div
            data-testid="demo-slide"
            className="@container-size h-80 overflow-hidden rounded-2xl bg-surface sm:h-[22rem]"
          >
            <div className="grid h-full items-center p-4 [--slide-h:1cqh] [--slide-min:1cqmin] [--slide-w:1cqw]">
              <SlideView slide={shown.slide} />
            </div>
          </div>
          <p
            aria-live="polite"
            className="grid min-h-20 content-center px-2 pt-3 text-lg leading-snug text-white"
          >
            <span>
              Bayo&apos;s topic: <strong className="font-display">{shown.topic}</strong>
            </span>
          </p>
        </div>
        <svg
          viewBox="-16 -20 232 440"
          aria-hidden
          className="mx-auto -mb-1 h-64 sm:-ml-12 sm:h-[25rem] sm:max-w-none"
        >
          <Person
            who="bayo"
            mood="shout"
            look={[-4, -1]}
            legs
            left={[2, 150, 2, 92]}
            right={[196, 206, 164, 262]}
          />
          <path d="M2 92l-10-50" stroke="#6b3f22" strokeWidth="7" strokeLinecap="round" />
        </svg>
      </div>
    </section>
  );
}
