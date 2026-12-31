import type { GameDefinition } from "@/core/types";

export { prompts } from "./content";
export { PlayScreen } from "./PlayScreen";

export const definition: GameDefinition = {
  id: "pitch-me",
  name: "Pitch Me If You Can",
  description: "Sell a useless product to a buyer with a secret reason to say yes.",
  short: "Sell a useless product.",
  minPlayers: 3,
  maxPlayers: 20,
  estimatedMinutes: 15,
  bestScreen: "phone",
  hasSecrets: true,
};

export const rules = [
  "The buyer secretly sees the one thing that will make them buy.",
  "The seller gets a useless product and one minute to sell it.",
  "The secret comes out, and the room decides if the seller found it.",
  "Finding the secret is worth 3 points. Pure charm is worth 2.",
] as const;

export const bigGroupTip = "With 10 or more, pick 5 or 6 sellers. Everybody else can heckle.";
