import type { Prompt } from "@/core/types";

/** Starting topics from the PRD, which asks for at least 100. */
export const prompts: readonly Prompt[] = [
  { id: "debate-001", category: "money", text: "Money can buy happiness" },
  { id: "debate-002", category: "relationships", text: "Being broke is better than being in a relationship" },
  { id: "debate-003", category: "relationships", text: "Your partner should have access to your phone" },
  { id: "debate-004", category: "ridiculous", text: "Sleeping is a productive activity" },
  { id: "debate-005", category: "friendship", text: "Every friendship needs an expiry date" },
  { id: "debate-006", category: "family", text: "Nigerian parents should pay their adult children's bills" },
  { id: "debate-007", category: "ridiculous", text: "It is better to be feared than loved" },
  { id: "debate-008", category: "friendship", text: "Men and women can never be just friends" },
  { id: "debate-009", category: "marriage", text: "Being single is better than being married" },
  { id: "debate-010", category: "social media", text: "Social media has made relationships worse" },
];
