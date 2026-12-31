import type { GameDefinition } from "@/core/types";

export { prompts } from "./content";
export { PlayScreen } from "./PlayScreen";

export const definition: GameDefinition = {
  id: "say-it-like",
  name: "Say It Like",
  description: "Read a normal sentence as a secret character. Can they guess who you are?",
  short: "Read a line as a secret character.",
  minPlayers: 3,
  maxPlayers: 20,
  estimatedMinutes: 10,
  bestScreen: "phone",
  hasSecrets: true,
};

export const rules = [
  "Look at your secret character. Nobody else should see it.",
  "Read the sentence the way that character would say it.",
  "Everybody else shouts who you are, from six choices.",
  "If somebody is right, you both get a point. If people say it together, they all get one.",
] as const;

export const bigGroupTip = "With 10 or more, pick 5 or 6 performers. Everybody can guess.";
