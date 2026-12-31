"use client";

import { PartyGame, type PartyConfig } from "../powerpoint-party/screens/PartyGame";
import { categories, CUES, getSlide, prompts, slidesFor } from "./decks";

/** Plays exactly like PowerPoint Party, except that each topic brings its own slides. */
const config: PartyConfig = {
  id: "make-it-make-sense",
  name: "Make It Make Sense",
  prompts,
  categories,
  prepareHint:
    "Think of two or three reasons why this is true. Your five slides will help you prove it, and each one tells you what to do with it. Tap the slide to move on.",
  getSlide,
  cueFor: (slide) => CUES[slide.type],
  slidesFor: (topicId) => slidesFor(topicId).map((slide) => slide.id),
};

export const PlayScreen = () => <PartyGame config={config} />;
