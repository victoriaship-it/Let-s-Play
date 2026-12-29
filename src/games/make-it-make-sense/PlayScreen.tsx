"use client";

import { PartyGame, type PartyConfig } from "../powerpoint-party/screens/PartyGame";
import { categories, getSlide, prompts, slidesFor } from "./decks";
import { slideGround } from "./ground";

/** Plays exactly like PowerPoint Party, except that each topic brings its own slides. */
const config: PartyConfig = {
  id: "make-it-make-sense",
  name: "Make It Make Sense",
  prompts,
  categories,
  prepareHint:
    "Plan your argument. You will see five slides about this topic, for the first time, together with everybody else. Tap the slide to move on.",
  getSlide,
  groundFor: slideGround,
  slidesFor: (topicId) => slidesFor(topicId).map((slide) => slide.id),
};

export const PlayScreen = () => <PartyGame config={config} />;
