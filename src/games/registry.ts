import type { ComponentType } from "react";
import { GAME_IDS, type GameDefinition, type GameId, type Prompt } from "@/core/types";
import * as charades from "./charades";
import * as debateArena from "./debate-arena";
import * as familyMeeting from "./family-meeting";
import * as impostor from "./impostor";
import * as makeItMakeSense from "./make-it-make-sense";
import * as pitchMe from "./pitch-me";
import * as powerpointParty from "./powerpoint-party";
import * as sayItLike from "./say-it-like";

export type GameModule = {
  definition: GameDefinition;
  rules: readonly string[];
  /** Shown when there are 10 or more players. */
  bigGroupTip: string;
  prompts: readonly Prompt[];
  PlayScreen: ComponentType;
};

/** To add a game: create its folder, add its id to GameId and GAME_IDS, then list it here. */
const modules: Record<GameId, GameModule> = {
  impostor,
  "powerpoint-party": powerpointParty,
  "make-it-make-sense": makeItMakeSense,
  "debate-arena": debateArena,
  charades,
  "pitch-me": pitchMe,
  "family-meeting": familyMeeting,
  "say-it-like": sayItLike,
};

export const games: readonly GameModule[] = GAME_IDS.map((id) => modules[id]);

export const getGame = (id: string): GameModule | undefined =>
  games.find((game) => game.definition.id === id);

/** Why a game can't start with this many players, or null if it can. */
export function whyUnavailable(game: GameDefinition, playerCount: number): string | null {
  if (playerCount < game.minPlayers) {
    const missing = game.minPlayers - playerCount;
    return `Needs ${missing} more ${missing === 1 ? "player" : "players"}`;
  }
  if (playerCount > game.maxPlayers) return `Takes up to ${game.maxPlayers} players`;
  return null;
}
