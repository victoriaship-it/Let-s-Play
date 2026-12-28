import type { Prompt } from "@/core/types";

/** Starting topics from the PRD, which asks for at least 100. */
export const prompts: readonly Prompt[] = [
  { id: "ppt-001", category: "friendship", text: "Why I would be the worst person to take on a road trip" },
  { id: "ppt-002", category: "friendship", text: "Ranking my friends by who would survive a zombie apocalypse" },
  { id: "ppt-003", category: "friendship", text: "Why my friend should never be allowed to manage a country" },
  { id: "ppt-004", category: "conspiracy theories", text: "Evidence that my friend is secretly a villain" },
  { id: "ppt-005", category: "hypothetical situations", text: "Which of us would get arrested first, and why?" },
  { id: "ppt-006", category: "relationships and dating", text: "Why being single is a full-time job" },
  { id: "ppt-007", category: "friendship", text: "Why I would never trust my friend with my secrets" },
  { id: "ppt-008", category: "friendship", text: "Ranking everyone here by their chances of becoming famous" },
  { id: "ppt-009", category: "relationships and dating", text: "Why my friend would make a terrible spouse" },
  { id: "ppt-010", category: "ridiculous theories", text: "Convincing everyone that an ordinary object is revolutionary" },
];

export const SLIDE_TYPES = [
  "dramatic-title",
  "fake-chart",
  "suspicious-diagram",
  "made-up-statistic",
  "expert-advice",
  "before-and-after",
  "timeline",
  "unexpected-object",
  "closing-demand",
] as const;

export type Slide = { id: string; type: (typeof SLIDE_TYPES)[number]; title: string; body?: string };

/** Surprise slides. The PRD asks for at least 100. */
export const slides: readonly Slide[] = [];
