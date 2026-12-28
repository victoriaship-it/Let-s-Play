import { pickRandom, type Rng } from "../random/random";
import type { Prompt, SensitiveSubject } from "../types";

export type PromptFilter = {
  categories?: readonly string[];
  difficulties?: readonly NonNullable<Prompt["difficulty"]>[];
  /** Subjects the host turned off. */
  excludedSubjects?: readonly SensitiveSubject[];
};

export function filterPrompts(prompts: readonly Prompt[], filter: PromptFilter = {}): Prompt[] {
  const { categories, difficulties, excludedSubjects = [] } = filter;
  return prompts.filter(
    (prompt) =>
      (!categories?.length || categories.includes(prompt.category)) &&
      (!difficulties?.length ||
        (prompt.difficulty !== undefined && difficulties.includes(prompt.difficulty))) &&
      (prompt.subject === undefined || !excludedSubjects.includes(prompt.subject)),
  );
}

/**
 * Picks a prompt not yet used tonight. When the filtered set has run out, it starts
 * again and only that set's ids are cleared from the used list.
 */
export function drawPrompt(
  prompts: readonly Prompt[],
  usedIds: readonly string[],
  filter: PromptFilter = {},
  rng: Rng = Math.random,
): { prompt: Prompt; usedIds: string[] } | null {
  const pool = filterPrompts(prompts, filter);
  if (pool.length === 0) return null;

  const used = new Set(usedIds);
  const fresh = pool.filter((prompt) => !used.has(prompt.id));
  if (fresh.length > 0) {
    const prompt = pickRandom(fresh, rng)!;
    return { prompt, usedIds: [...usedIds, prompt.id] };
  }

  const poolIds = new Set(pool.map((prompt) => prompt.id));
  const last = usedIds.at(-1);
  // Avoid showing the same prompt twice in a row across the restart.
  const candidates = pool.length > 1 ? pool.filter((prompt) => prompt.id !== last) : pool;
  const prompt = pickRandom(candidates, rng)!;
  return { prompt, usedIds: [...usedIds.filter((id) => !poolIds.has(id)), prompt.id] };
}

/** Custom prompts are stored as plain text; this gives them stable ids for the draw. */
export function customToPrompts(texts: readonly string[]): Prompt[] {
  return texts.map((text) => ({ id: `custom:${text}`, text, category: "custom" }));
}
