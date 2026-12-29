import type { Prompt, SensitiveSubject } from "../types";

type Level = NonNullable<Prompt["difficulty"]>;

const slug = (text: string) =>
  text
    .normalize("NFD")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Turns lists of text into prompts. Each id comes from the category and the text, so adding
 * or removing a prompt never changes the id of another.
 */
export function definePrompts(
  prefix: string,
  source: Readonly<Record<string, readonly string[] | Readonly<Record<Level, readonly string[]>>>>,
  subjectOf: (text: string) => SensitiveSubject | undefined = () => undefined,
): { categories: readonly string[]; prompts: readonly Prompt[] } {
  const make = (category: string, text: string, difficulty?: Level): Prompt => ({
    id: `${prefix}:${slug(category)}:${slug(text)}`,
    text,
    category,
    difficulty,
    subject: subjectOf(text),
  });
  const categories = Object.keys(source);
  const prompts = categories.flatMap((category) => {
    const group = source[category]!;
    if (Array.isArray(group)) return group.map((text: string) => make(category, text));
    const levels = group as Readonly<Record<Level, readonly string[]>>;
    return (["easy", "medium", "hard"] as const).flatMap((level) =>
      levels[level].map((text) => make(category, text, level)),
    );
  });
  return { categories, prompts };
}
