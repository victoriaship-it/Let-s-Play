import type { GameDefinition } from "@/core/types";

export { prompts } from "./content";
export { PlayScreen } from "./screens/PlayScreen";

export const definition: GameDefinition = {
  id: "charades",
  name: "Charades",
  description: "Act it out. No talking, no pointing, no begging.",
  short: "Act it out. No talking.",
  minPlayers: 4,
  maxPlayers: 20,
  estimatedMinutes: 15,
  bestScreen: "phone",
  hasSecrets: true,
};

export const rules = [
  "Split into teams. One person acts, their team guesses.",
  "Only the actor may see the screen. The word shows straight away.",
  "Mark it Correct or Skip before time runs out.",
  "Every team gets the same number of turns.",
] as const;

export const bigGroupTip = "With 10 or more, play with 3 teams.";
