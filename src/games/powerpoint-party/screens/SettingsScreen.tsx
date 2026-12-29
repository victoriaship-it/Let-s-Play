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
import { CustomPrompts } from "@/components/CustomPrompts";
import { Screen } from "@/components/Screen";
import { customToPrompts, filterPrompts } from "@/core/content/prompts";
import { MIN_PLAYERS } from "@/core/players/players";
import { useNight } from "@/core/session/store";
import type { Player } from "@/core/types";
import {
  BIG_GROUP,
  DEFAULT_PREPARE_MS,
  DEFAULT_PRESENT_MS,
  suggestPresenters,
  type PartySettings,
} from "../rules";
import type { PartyConfig } from "./PartyGame";

const PREPARE = [30, 60, 90];
const PRESENT = [60, 90, 120, 180];

export function SettingsScreen({
  config,
  players,
  initial,
  onStart,
}: {
  config: PartyConfig;
  players: readonly Player[];
  initial?: PartySettings;
  onStart: (settings: PartySettings, presenterIds: string[]) => void;
}) {
  const { categories, prompts } = config;
  const custom = useNight((s) => s.customPrompts[config.id]);
  const [presenters, setPresenters] = useState(() => suggestPresenters(players.map((p) => p.id)));
  const [settings, setSettings] = useState<PartySettings>(
    initial ?? {
      inPairs: false,
      categories: [...categories, "custom"],
      excludedSubjects: [],
      prepareMs: DEFAULT_PREPARE_MS,
      presentMs: DEFAULT_PRESENT_MS,
    },
  );
  const change = (part: Partial<PartySettings>) => setSettings({ ...settings, ...part });

  if (players.length < MIN_PLAYERS) {
    return (
      <Screen title={config.name}>
        <p className="text-xl">{config.name} needs at least {MIN_PLAYERS} players.</p>
        <ButtonLink href="/players">Add players</ButtonLink>
      </Screen>
    );
  }

  const topicCount = settings.categories.length
    ? filterPrompts([...prompts, ...customToPrompts(custom)], settings).length
    : 0;
  const actCount = settings.inPairs ? Math.ceil(presenters.length / 2) : presenters.length;
  const problem =
    actCount < 2
      ? `Pick at least ${settings.inPairs ? "3 presenters to make 2 acts" : "2 presenters"}.`
      : topicCount === 0
        ? "Pick at least one category."
        : null;
  const minutes = Math.ceil((actCount * (settings.prepareMs + settings.presentMs)) / 60_000);

  return (
    <Screen title={config.name}>
      <Button
        className="min-h-16 text-xl"
        disabled={problem !== null}
        onClick={() => onStart(settings, presenters)}
      >
        Set the order
      </Button>
      <p role="status" className="font-bold">
        {problem ??
          `${actCount} presentations, about ${minutes} minutes. ${topicCount} ${topicCount === 1 ? "topic" : "topics"} to pick from.`}
      </p>

      <ChoiceGroup legend="Who is presenting?">
        {players.map((player) => (
          <Choice
            key={player.id}
            checked={presenters.includes(player.id)}
            onChange={() => setPresenters(toggleItem(presenters, player.id))}
          >
            {player.name}
          </Choice>
        ))}
      </ChoiceGroup>
      {players.length >= BIG_GROUP && (
        <p>We picked 6 at random so nobody waits too long. Change it if you like.</p>
      )}
      <ChoiceGroup legend="Presenting">
        <Choice
          type="radio"
          name="mode"
          checked={!settings.inPairs}
          onChange={() => change({ inPairs: false })}
        >
          Alone
        </Choice>
        <Choice
          type="radio"
          name="mode"
          checked={settings.inPairs}
          onChange={() => change({ inPairs: true })}
        >
          In pairs
        </Choice>
      </ChoiceGroup>
      {config.customExample && <CustomPrompts gameId={config.id} example={config.customExample} />}
      <ChoiceGroup legend="Time to prepare">
        {PREPARE.map((seconds) => (
          <Choice
            key={seconds}
            type="radio"
            name="prepare"
            checked={settings.prepareMs === seconds * 1000}
            onChange={() => change({ prepareMs: seconds * 1000 })}
          >
            {seconds} sec
          </Choice>
        ))}
      </ChoiceGroup>
      <ChoiceGroup legend="Time to present">
        {PRESENT.map((seconds) => (
          <Choice
            key={seconds}
            type="radio"
            name="present"
            checked={settings.presentMs === seconds * 1000}
            onChange={() => change({ presentMs: seconds * 1000 })}
          >
            {seconds / 60} min
          </Choice>
        ))}
      </ChoiceGroup>
      <CategoryChoices
        all={custom.length ? ["custom", ...categories] : categories}
        labels={{ custom: "Your own topics" }}
        chosen={settings.categories}
        onChange={(chosen) => change({ categories: chosen })}
      />
      {prompts.some((prompt) => prompt.subject) && (
        <SubjectChoices
          legend="Allow topics about"
          excluded={settings.excludedSubjects}
          onChange={(excludedSubjects) => change({ excludedSubjects })}
        />
      )}
    </Screen>
  );
}
