import type { GameDefinition } from "@/core/types";

export { prompts } from "./content";
export { PlayScreen } from "./screens/PlayScreen";

export const definition: GameDefinition = {
  id: "impostor",
  name: "Impostor",
  description: "Everybody knows the word except one person. Find who is bluffing.",
  short: "One person doesn't know the word.",
  minPlayers: 3,
  maxPlayers: 20,
  estimatedMinutes: 10,
  bestScreen: "phone",
  hasSecrets: true,
};

export const rules = [
  "Pass the device round. Everyone checks their role in private.",
  "Take turns to give one clue about the word.",
  "Argue it out, then vote by a show of hands.",
  "A caught impostor gets one chance to guess the word.",
] as const;

export const bigGroupTip = "With 10 or more, use 2 impostors and one-word clues.";
