import type { ReactNode } from "react";

export const toggleItem = <T,>(list: readonly T[], item: T): T[] =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

export function ChoiceGroup({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 font-bold">{legend}</legend>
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
    <label className="relative flex min-h-11 max-w-full cursor-pointer items-center gap-2 rounded-full border-2 border-line bg-surface px-4 has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:outline-4 has-focus-visible:outline-offset-2 has-focus-visible:outline-ink has-disabled:cursor-not-allowed has-disabled:opacity-50">
      {/* The real input is there for the keyboard and for screen readers. The label takes the taps. */}
      <input type={type} className="peer absolute inset-y-0 left-0 w-3 opacity-0" {...input} />
      <svg viewBox="0 0 16 16" aria-hidden className="hidden size-3.5 shrink-0 peer-checked:block">
        <path
          d="M2 9l4 4 8-10"
          fill="none"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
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
        className="min-h-11 px-2 underline"
        onClick={() => onChange(everything ? [] : [...all])}
      >
        {everything ? "Clear all" : "Pick all"}
      </button>
    </ChoiceGroup>
  );
}
