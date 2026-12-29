import type { ReactNode } from "react";

export const toggleItem = <T,>(list: readonly T[], item: T): T[] =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

export function ChoiceGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-xl font-black">{legend}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

/** A real checkbox or radio inside a big tappable label. The tick means colour is not the only sign. */
export function Choice({
  children,
  type = "checkbox",
  ...input
}: {
  children: ReactNode;
  type?: "checkbox" | "radio";
  name?: string;
  checked: boolean;
  disabled?: boolean;
  onChange: () => void;
}) {
  return (
    <label className="flex min-h-12 max-w-full cursor-pointer items-center gap-2 rounded-2xl border-2 border-line bg-surface px-4 font-bold has-checked:border-primary has-checked:bg-primary has-checked:text-white has-disabled:cursor-not-allowed has-disabled:opacity-50">
      <input type={type} className="size-5 shrink-0 accent-plum" {...input} />
      <span className="min-w-0 truncate">{children}</span>
    </label>
  );
}

const SUBJECTS = ["religion", "politics"] as const;
type Subject = (typeof SUBJECTS)[number];

export function SubjectChoices({
  legend,
  excluded,
  onChange,
}: {
  legend: string;
  excluded: readonly Subject[];
  onChange: (excluded: Subject[]) => void;
}) {
  return (
    <ChoiceGroup legend={legend}>
      {SUBJECTS.map((subject) => (
        <Choice
          key={subject}
          checked={!excluded.includes(subject)}
          onChange={() => onChange(toggleItem(excluded, subject))}
        >
          <span className="capitalize">{subject}</span>
        </Choice>
      ))}
    </ChoiceGroup>
  );
}

export function CategoryChoices({
  all,
  labels = {},
  chosen,
  onChange,
}: {
  all: readonly string[];
  labels?: Readonly<Record<string, string>>;
  chosen: readonly string[];
  onChange: (chosen: string[]) => void;
}) {
  const everything = all.every((category) => chosen.includes(category));
  return (
    <ChoiceGroup legend="Categories">
      {all.map((category) => (
        <Choice
          key={category}
          checked={chosen.includes(category)}
          onChange={() => onChange(toggleItem(chosen, category))}
        >
          {labels[category] ?? category}
        </Choice>
      ))}
      <button
        className="min-h-12 px-2 font-bold underline"
        onClick={() => onChange(everything ? [] : [...all])}
      >
        {everything ? "Clear all" : "Pick all"}
      </button>
    </ChoiceGroup>
  );
}
