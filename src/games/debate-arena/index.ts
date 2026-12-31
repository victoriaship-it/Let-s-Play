import type { GameDefinition } from "@/core/types";

export { prompts } from "./content";
export { PlayScreen } from "./screens/PlayScreen";

export const definition: GameDefinition = {
  id: "debate-arena",
  name: "Debate Arena",
  description: "Defend a side you did not choose, whether you believe it or not.",
  short: "Defend a side you didn't choose.",
  minPlayers: 3,
  maxPlayers: 20,
  estimatedMinutes: 10,
  bestScreen: "large",
  hasSecrets: false,
};

export const rules = [
  "The app picks the topic and who is For or Against.",
  "Both sides prepare, then speak in turn.",
  "Add a rebuttal if the matter is not settled.",
  "Everyone else votes for the better argument.",
] as const;

export const bigGroupTip = "With 10 or more, debate in teams of 2 or 3.";
