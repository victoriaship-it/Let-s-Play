import type { GameDefinition } from "@/core/types";

export { prompts } from "./decks";
export { PlayScreen } from "./PlayScreen";

export const definition: GameDefinition = {
  id: "make-it-make-sense",
  name: "Make It Make Sense",
  description: "The slides match your topic. Now prove it, like an expert.",
  short: "The slides match. Now prove it.",
  minPlayers: 3,
  maxPlayers: 20,
  estimatedMinutes: 20,
  bestScreen: "large",
  hasSecrets: false,
};

export const rules = [
  "Get a topic. You can swap it once.",
  "Think of why it is true, while the slides stay hidden.",
  "Use the five slides made for that topic to prove your point.",
  "The audience votes. Nobody votes for themselves.",
] as const;

export const bigGroupTip = "With 10 or more, pick 5 or 6 presenters, or present in pairs.";
