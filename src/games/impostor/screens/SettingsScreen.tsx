"use client";

import { useState } from "react";
import { Button } from "@/components/Button";
import {
  CategoryChoices,
  Choice,
  ChoiceGroup,
  SubjectChoices,
  toggleItem,
} from "@/components/Choices";
import { MoreOptions } from "@/components/MoreOptions";
import { Actions, Screen } from "@/components/Screen";
import { filterPrompts } from "@/core/content/prompts";
import { categories, prompts } from "../content";
import {
  DEFAULT_DISCUSSION_MS,
  defaultImpostorCount,
  maxImpostorCount,
  type ImpostorSettings,
} from "../rules";

const LEVELS = ["easy", "medium", "hard"] as const;
const MINUTES = [1, 2, 3, 4, 5];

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

  // An empty list means "no filter" to the shared picker, so it is counted as nothing here.
  const wordCount =
    settings.categories.length && settings.difficulties.length
      ? filterPrompts(prompts, settings).length
      : 0;

  return (
    <Screen title="Set up the game">
      <ChoiceGroup legend="Impostors">
        {[1, 2].map((count) => (
          <Choice
            key={count}
            type="radio"
            name="impostors"
            checked={settings.impostorCount === count}
            disabled={count > maxImpostorCount(playerCount)}
            onChange={() => change({ impostorCount: count })}
          >
            {count === 2 && maxImpostorCount(playerCount) < 2 ? "2 (needs 7 players)" : count}
          </Choice>
        ))}
      </ChoiceGroup>
      <ChoiceGroup legend="Talking time">
        {MINUTES.map((minutes) => (
          <Choice
            key={minutes}
            type="radio"
            name="minutes"
            checked={settings.discussionMs === minutes * 60_000}
            onChange={() => change({ discussionMs: minutes * 60_000 })}
          >
            {minutes} min
          </Choice>
        ))}
      </ChoiceGroup>
      <MoreOptions hint="Word level, categories and touchy subjects">
        <ChoiceGroup legend="Word level">
          {LEVELS.map((level) => (
            <Choice
              key={level}
              checked={settings.difficulties.includes(level)}
              onChange={() => change({ difficulties: toggleItem(settings.difficulties, level) })}
            >
              <span className="capitalize">{level}</span>
            </Choice>
          ))}
        </ChoiceGroup>
        <CategoryChoices
          all={categories}
          chosen={settings.categories}
          onChange={(chosenCategories) => change({ categories: chosenCategories })}
        />
        <SubjectChoices
          legend="Allow words about"
          excluded={settings.excludedSubjects}
          onChange={(excludedSubjects) => change({ excludedSubjects })}
        />
      </MoreOptions>
      <Actions
        note={
          <p role="status" className="text-sm font-bold">
            {wordCount === 0
              ? "Pick at least one category and one level."
              : `${wordCount} ${wordCount === 1 ? "word" : "words"} to pick from.`}
          </p>
        }
      >
        <Button disabled={wordCount === 0} onClick={() => onStart(settings)}>
          Deal the roles
        </Button>
      </Actions>
    </Screen>
  );
}
