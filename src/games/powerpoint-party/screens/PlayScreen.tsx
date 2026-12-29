"use client";

import { categories, prompts } from "../content";
import { getSlide } from "../slides";
import { PartyGame, type PartyConfig } from "./PartyGame";

const config: PartyConfig = {
  id: "powerpoint-party",
  name: "PowerPoint Party",
  prompts,
  categories,
  customExample: "Why Tunde is always last to pay",
  prepareHint:
    "Plan your opening line. You will see five slides, for the first time, together with everybody else. Tap the slide to move on.",
  getSlide,
};

export const PlayScreen = () => <PartyGame config={config} />;
