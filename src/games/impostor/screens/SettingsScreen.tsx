"use client";

import { useState, type ReactNode } from "react";
import { Button, ButtonLink } from "@/components/Button";
import { Screen } from "@/components/Screen";
import { filterPrompts } from "@/core/content/prompts";
import { MIN_PLAYERS } from "@/core/players/players";
import { categories, prompts } from "../content";
import {
  DEFAULT_DISCUSSION_MS,
  defaultImpostorCount,
  maxImpostorCount,
  type ImpostorSettings,
} from "../rules";

const LEVELS = ["easy", "medium", "hard"] as const;
const SUBJECTS = ["religion", "politics"] as const;
const MINUTES = [1, 2, 3, 4, 5];

const toggle = <T,>(list: readonly T[], item: T) =>
  list.includes(item) ? list.filter((other) => other !== item) : [...list, item];

export function SettingsScreen({
  playerCount,
  initial,
  onStart,
}: {
  playerCount: number;
  initial?: ImpostorSettings;
  onStart: (settings: ImpostorSettings) => void;
}) {
  const [chosen, setChosen] = useState<ImpostorSettings>(
    initial ?? {
      categories: [...categories],
      difficulties: ["easy", "medium"],
      excludedSubjects: [],
      impostorCount: defaultImpostorCount(playerCount),
      discussionMs: DEFAULT_DISCUSSION_MS,
    },
  );
  // People may have left since the last round.
  const settings = {
    ...chosen,
    impostorCount: Math.min(chosen.impostorCount, maxImpostorCount(playerCount)),
  };
  const change = (part: Partial<ImpostorSettings>) => setChosen({ ...settings, ...part });

  if (playerCount < MIN_PLAYERS) {
    return (
      <Screen title="Impostor">
        <p className="text-xl">Impostor needs at least {MIN_PLAYERS} players.</p>
        <ButtonLink href="/players">Add players</ButtonLink>
      </Screen>
    );
  }

  // An empty list means "no filter" to the shared picker, so it is counted as nothing here.
  const wordCount =
    settings.categories.length && settings.difficulties.length
      ? filterPrompts(prompts, settings).length
      : 0;

  return (
    <Screen title="Impostor">
      <p className="text-xl">{playerCount} players. Change anything, or just deal.</p>
      <Button
        className="min-h-16 text-xl"
        disabled={wordCount === 0}
        onClick={() => onStart(settings)}
      >
        Deal the roles
      </Button>
      <p role="status" className="font-bold">
        {wordCount === 0
          ? "Pick at least one category and one level."
          : `${wordCount} ${wordCount === 1 ? "word" : "words"} to pick from.`}
      </p>

      <Group legend="Impostors">
        {[1, 2].map((count) => (
          <Chip
            key={count}
            type="radio"
            name="impostors"
            checked={settings.impostorCount === count}
            disabled={count > maxImpostorCount(playerCount)}
            onChange={() => change({ impostorCount: count })}
          >
            {count === 2 && maxImpostorCount(playerCount) < 2 ? "2 (needs 7 players)" : count}
          </Chip>
        ))}
      </Group>
      <Group legend="Talking time">
        {MINUTES.map((minutes) => (
          <Chip
            key={minutes}
            type="radio"
            name="minutes"
            checked={settings.discussionMs === minutes * 60_000}
            onChange={() => change({ discussionMs: minutes * 60_000 })}
          >
            {minutes} min
          </Chip>
        ))}
      </Group>
      <Group legend="Word level">
        {LEVELS.map((level) => (
          <Chip
            key={level}
            checked={settings.difficulties.includes(level)}
            onChange={() => change({ difficulties: toggle(settings.difficulties, level) })}
          >
            <span className="capitalize">{level}</span>
          </Chip>
        ))}
      </Group>
      <Group legend="Categories">
        {categories.map((category) => (
          <Chip
            key={category}
            checked={settings.categories.includes(category)}
            onChange={() => change({ categories: toggle(settings.categories, category) })}
          >
            {category}
          </Chip>
        ))}
        <Button
          variant="secondary"
          onClick={() =>
            change({
              categories: settings.categories.length === categories.length ? [] : [...categories],
            })
          }
        >
          {settings.categories.length === categories.length ? "Clear all" : "Pick all"}
        </Button>
      </Group>
      <Group legend="Allow words about">
        {SUBJECTS.map((subject) => (
          <Chip
            key={subject}
            checked={!settings.excludedSubjects.includes(subject)}
            onChange={() =>
              change({ excludedSubjects: toggle(settings.excludedSubjects, subject) })
            }
          >
            <span className="capitalize">{subject}</span>
          </Chip>
        ))}
      </Group>
    </Screen>
  );
}

function Group({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-2 text-xl font-black">{legend}</legend>
      <div className="flex flex-wrap gap-2">{children}</div>
    </fieldset>
  );
}

/** A real checkbox or radio inside a big tappable label. The tick means colour is not the only sign. */
function Chip({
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
    <label className="flex min-h-12 cursor-pointer items-center gap-2 rounded-2xl border-2 border-ink bg-surface px-4 font-bold has-checked:bg-accent has-disabled:cursor-not-allowed has-disabled:opacity-50">
      <input type={type} className="size-5 accent-ink" {...input} />
      {children}
    </label>
  );
}
