import type { GameDefinition } from "@/core/types";

export { prompts } from "./content";
export { PlayScreen } from "./screens/PlayScreen";

export const definition: GameDefinition = {
  id: "powerpoint-party",
  name: "PowerPoint Party",
  description: "Present slides you have never seen, with your full chest.",
  short: "Present slides you have never seen.",
  minPlayers: 3,
  maxPlayers: 20,
  estimatedMinutes: 20,
  bestScreen: "large",
  hasSecrets: false,
};

export const rules = [
  "Get a ridiculous topic. You can swap it once.",
  "Prepare while the slides stay hidden.",
  "Present five surprise slides before time runs out.",
  "The audience votes. Nobody votes for themselves.",
] as const;

export const bigGroupTip = "With 10 or more, pick 5 or 6 presenters, or present in pairs.";
