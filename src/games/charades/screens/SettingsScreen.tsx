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
    shuffleTeams(ids, Math.min(most, suggestedTeams(players.length))),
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
    <Screen title="Set up the game">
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
      <section aria-labelledby="teams" className="grid gap-3">
        <h2 id="teams" className="font-sans text-base font-bold tracking-normal">
          Teams
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {teams.map((team) => (
            <section
              key={team.id}
              aria-label={team.name}
              className="min-w-0 rounded-2xl bg-paper p-4"
            >
              <h3 className="mb-1 font-sans text-base font-bold tracking-normal">{team.name}</h3>
              <ul>
                {team.playerIds.map((id) => {
                  const name = players.find((p) => p.id === id)?.name ?? "Someone";
                  return (
                    <li key={id} className="flex items-center gap-2 py-1">
                      <span className="min-w-0 flex-1 truncate">{name}</span>
                      <select
                        aria-label={`Team for ${name}`}
                        className="min-h-11 rounded-xl border-2 border-line bg-surface px-2"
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
        <Button
          variant="secondary"
          className="justify-self-start"
          onClick={() => setTeams(shuffleTeams(ids, teams.length))}
        >
          Shuffle the teams
        </Button>
      </section>
      <MoreOptions hint="Turns, time, sound, level and categories">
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
      </MoreOptions>
      <Actions
        note={
          <p role="status" className="text-sm font-bold">
            {problem ?? `About ${minutes} minutes of acting. ${promptCount} prompts to pick from.`}
          </p>
        }
      >
        <Button disabled={problem !== null} onClick={() => onStart(settings, teams)}>
          Start with these teams
        </Button>
      </Actions>
    </Screen>
  );
}
