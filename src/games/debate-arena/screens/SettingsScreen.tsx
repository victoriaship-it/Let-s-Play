"use client";

import { useState } from "react";
import { Button, ButtonLink } from "@/components/Button";
import { CategoryChoices, Choice, ChoiceGroup, SubjectChoices } from "@/components/Choices";
import { CustomPrompts } from "@/components/CustomPrompts";
import { Screen } from "@/components/Screen";
import { customToPrompts, filterPrompts } from "@/core/content/prompts";
import { MIN_PLAYERS } from "@/core/players/players";
import { useNight } from "@/core/session/store";
import { categories, prompts } from "../content";
import {
  DEFAULT_PREPARE_MS,
  DEFAULT_REBUTTAL_MS,
  DEFAULT_SPEAK_MS,
  maxSideSize,
  suggestedSideSize,
  type DebateSettings,
} from "../rules";

const TIMES = [
  { key: "prepareMs", legend: "Time to prepare", seconds: [30, 60, 90] },
  { key: "speakMs", legend: "Time to speak", seconds: [60, 90, 120] },
  { key: "rebuttalMs", legend: "Rebuttals", seconds: [0, 30, 45, 60] },
] as const;

export function SettingsScreen({
  playerCount,
  initial,
  onStart,
}: {
  playerCount: number;
  initial?: DebateSettings;
  onStart: (settings: DebateSettings) => void;
}) {
  const custom = useNight((s) => s.customPrompts["debate-arena"]);
  const [chosen, setChosen] = useState<DebateSettings>(
    initial ?? {
      sideSize: suggestedSideSize(playerCount),
      categories: [...categories, "custom"],
      excludedSubjects: [],
      prepareMs: DEFAULT_PREPARE_MS,
      speakMs: DEFAULT_SPEAK_MS,
      rebuttalMs: DEFAULT_REBUTTAL_MS,
    },
  );
  const largest = maxSideSize(playerCount);
  const settings = { ...chosen, sideSize: Math.min(chosen.sideSize, largest) };
  const change = (part: Partial<DebateSettings>) => setChosen({ ...settings, ...part });

  if (playerCount < MIN_PLAYERS) {
    return (
      <Screen title="Debate Arena">
        <p className="text-xl">
          Debate Arena needs at least {MIN_PLAYERS} players: two to argue and one to vote.
        </p>
        <ButtonLink href="/players">Add players</ButtonLink>
      </Screen>
    );
  }

  const topicCount = settings.categories.length
    ? filterPrompts([...prompts, ...customToPrompts(custom)], settings).length
    : 0;
  const voters = playerCount - settings.sideSize * 2;

  return (
    <Screen title="Debate Arena">
      <Button
        className="min-h-16 text-xl"
        disabled={topicCount === 0}
        onClick={() => onStart(settings)}
      >
        Pick a topic and sides
      </Button>
      <p role="status" className="font-bold">
        {topicCount === 0
          ? "Pick at least one category."
          : `${voters} ${voters === 1 ? "person votes" : "people vote"}. ${topicCount} ${topicCount === 1 ? "topic" : "topics"} to pick from.`}
      </p>
      <ChoiceGroup legend="Who is debating?">
        {[1, 2, 3].map((size) => (
          <Choice
            key={size}
            type="radio"
            name="size"
            checked={settings.sideSize === size}
            disabled={size > largest}
            onChange={() => change({ sideSize: size })}
          >
            {size === 1 ? "One against one" : `Teams of ${size}`}
            {size > largest && ` (needs ${size * 2 + 1} players)`}
          </Choice>
        ))}
      </ChoiceGroup>
      <CustomPrompts gameId="debate-arena" example="Bayo should never hold the remote" />
      {TIMES.map(({ key, legend, seconds }) => (
        <ChoiceGroup key={key} legend={legend}>
          {seconds.map((value) => (
            <Choice
              key={value}
              type="radio"
              name={key}
              checked={settings[key] === value * 1000}
              onChange={() => change({ [key]: value * 1000 })}
            >
              {value === 0 ? "Off" : `${value} sec`}
            </Choice>
          ))}
        </ChoiceGroup>
      ))}
      <CategoryChoices
        all={custom.length ? ["custom", ...categories] : categories}
        labels={{ custom: "Your own topics" }}
        chosen={settings.categories}
        onChange={(list) => change({ categories: list })}
      />
      <SubjectChoices
        legend="Allow topics about"
        excluded={settings.excludedSubjects}
        onChange={(excludedSubjects) => change({ excludedSubjects })}
      />
    </Screen>
  );
}
