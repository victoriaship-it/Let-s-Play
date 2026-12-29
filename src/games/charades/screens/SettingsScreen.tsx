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
import { movePlayer, shuffleTeams } from "@/core/teams/teams";
import type { Player, Team } from "@/core/types";
import { categories, prompts } from "../content";
import {
  DEFAULT_TURN_MS,
  maxTeams,
  suggestedTeams,
  teamsAreValid,
  type CharadesSettings,
} from "../rules";

const LEVELS = ["easy", "medium", "hard"] as const;

export function SettingsScreen({
  players,
  initial,
  onStart,
}: {
  players: readonly Player[];
  initial?: CharadesSettings;
  onStart: (settings: CharadesSettings, teams: Team[]) => void;
}) {
  const ids = players.map((p) => p.id);
  const most = maxTeams(players.length);
  const [teams, setTeams] = useState<Team[]>(() =>
    most >= 2 ? shuffleTeams(ids, Math.min(most, suggestedTeams(players.length))) : [],
  );
  const [settings, setSettings] = useState<CharadesSettings>(
    initial ?? {
      categories: [...categories],
      difficulties: ["easy", "medium"],
      excludedSubjects: [],
      turnMs: DEFAULT_TURN_MS,
      turnsPerTeam: 3,
      sound: true,
    },
  );
  const change = (part: Partial<CharadesSettings>) => setSettings({ ...settings, ...part });

  if (most < 2) {
    return (
      <Screen title="Charades">
        <p className="text-xl">Charades needs at least 4 players, so each team has two.</p>
        <ButtonLink href="/players">Add players</ButtonLink>
      </Screen>
    );
  }

  const promptCount =
    settings.categories.length && settings.difficulties.length
      ? filterPrompts(prompts, settings).length
      : 0;
  const problem = !teamsAreValid(teams)
    ? "Every team needs at least 2 people."
    : promptCount === 0
      ? "Pick at least one category and one level."
      : null;
  const minutes = Math.ceil((teams.length * settings.turnsPerTeam * settings.turnMs) / 60_000);

  return (
    <Screen title="Charades">
      <Button
        className="min-h-16 text-xl"
        disabled={problem !== null}
        onClick={() => onStart(settings, teams)}
      >
        Start with these teams
      </Button>
      <p role="status" className="font-bold">
        {problem ?? `About ${minutes} minutes of acting. ${promptCount} prompts to pick from.`}
      </p>

      <section aria-labelledby="teams" className="grid gap-3">
        <h2 id="teams" className="text-xl font-black">
          Teams
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {teams.map((team) => (
            <section
              key={team.id}
              aria-label={team.name}
              className="min-w-0 rounded-3xl border-2 border-ink bg-surface p-4"
            >
              <h3 className="text-lg font-black">{team.name}</h3>
              <ul>
                {team.playerIds.map((id) => {
                  const name = players.find((p) => p.id === id)?.name ?? "Someone";
                  return (
                    <li key={id} className="flex items-center gap-2 py-1">
                      <span className="min-w-0 flex-1 truncate font-bold">{name}</span>
                      <select
                        aria-label={`Team for ${name}`}
                        className="min-h-11 rounded-xl border-2 border-ink bg-surface px-2"
                        value={team.id}
                        onChange={(event) => setTeams(movePlayer(teams, id, event.target.value))}
                      >
                        {teams.map((other) => (
                          <option key={other.id} value={other.id}>
                            {other.name}
                          </option>
                        ))}
                      </select>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
        <Button variant="secondary" onClick={() => setTeams(shuffleTeams(ids, teams.length))}>
          Shuffle the teams
        </Button>
      </section>
      <ChoiceGroup legend="How many teams?">
        {[2, 3, 4].map((count) => (
          <Choice
            key={count}
            type="radio"
            name="teams"
            checked={teams.length === count}
            disabled={count > most}
            onChange={() => setTeams(shuffleTeams(ids, count))}
          >
            {count}
          </Choice>
        ))}
      </ChoiceGroup>
      <ChoiceGroup legend="Turns for each team">
        {[1, 2, 3, 4, 5].map((count) => (
          <Choice
            key={count}
            type="radio"
            name="turns"
            checked={settings.turnsPerTeam === count}
            onChange={() => change({ turnsPerTeam: count })}
          >
            {count}
          </Choice>
        ))}
      </ChoiceGroup>
      <ChoiceGroup legend="Time for each turn">
        {[30, 60, 90].map((seconds) => (
          <Choice
            key={seconds}
            type="radio"
            name="time"
            checked={settings.turnMs === seconds * 1000}
            onChange={() => change({ turnMs: seconds * 1000 })}
          >
            {seconds} sec
          </Choice>
        ))}
      </ChoiceGroup>
      <ChoiceGroup legend="Sound">
        <Choice checked={settings.sound} onChange={() => change({ sound: !settings.sound })}>
          Buzz when time is up
        </Choice>
      </ChoiceGroup>
      <ChoiceGroup legend="Level">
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
        onChange={(list) => change({ categories: list })}
      />
      <SubjectChoices
        legend="Allow prompts about"
        excluded={settings.excludedSubjects}
        onChange={(excludedSubjects) => change({ excludedSubjects })}
      />
    </Screen>
  );
}
