import type { GameDefinition } from "@/core/types";

export { prompts } from "./content";
export { PlayScreen } from "./PlayScreen";

export const definition: GameDefinition = {
  id: "family-meeting",
  name: "Family Meeting",
  description: "You are in trouble. Give an excuse with three strange words in it.",
  short: "Talk your way out of trouble.",
  minPlayers: 3,
  maxPlayers: 20,
  estimatedMinutes: 15,
  bestScreen: "large",
  hasSecrets: false,
};

export const rules = [
  "The family accuses you of something silly.",
  "You get three strange words that must be in your excuse.",
  "Take a short time to prepare, then talk your way out of it.",
  "The family votes. Not guilty is 2 points, all three words is 1 more.",
] as const;

export const bigGroupTip =
  "With 10 or more, put 5 or 6 people in trouble. The rest are the family.";
