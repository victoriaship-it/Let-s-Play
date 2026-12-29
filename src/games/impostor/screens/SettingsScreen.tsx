"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/Button";
import {
  CategoryChoices,
  Choice,
  ChoiceGroup,
  SubjectChoices,
  toggleItem,
} from "@/components/Choices";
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
    </Screen>
  );
}
