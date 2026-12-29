import type { Slide, SlideType } from "../powerpoint-party/slides";

/** Each kind of slide has its own background, so a deck looks designed and never plain. */
const GROUNDS: Record<SlideType, string> = {
  "dramatic-title": "bg-accent",
  "fake-chart": "bg-surface",
  "suspicious-diagram": "bg-accent",
  "made-up-statistic": "bg-sun-pale",
  "expert-advice": "bg-aqua",
  "before-and-after": "bg-sun-pale",
  timeline: "bg-surface",
  "unexpected-object": "bg-paper",
  "closing-demand": "bg-coral",
};

export const slideGround = (slide: Slide) => GROUNDS[slide.type];
