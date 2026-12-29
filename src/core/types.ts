import type { TimerState } from "./timer/timer";

export type GameId =
  | "powerpoint-party"
  | "make-it-make-sense"
  | "impostor"
  | "charades"
  | "debate-arena"
  | "pitch-me"
  | "family-meeting"
  | "say-it-like";

export const GAME_IDS: readonly GameId[] = [
  "impostor",
  "powerpoint-party",
  "make-it-make-sense",
  "debate-arena",
  "charades",
  "pitch-me",
  "family-meeting",
  "say-it-like",
];

export type Player = { id: string; name: string; active: boolean };

export type Team = { id: string; name: string; playerIds: string[] };

export type ScoreEvent = {
  id: string;
  playerId: string;
  points: number;
  reason: string;
  gameId: GameId | "manual";
  createdAt: number;
  /** Events recorded together (one round) share a batch, so undo reverses the whole tap. */
  batchId: string;
};

/** A subject the host can switch off before a game. */
export type SensitiveSubject = "religion" | "politics";

export type Prompt = {
  id: string;
  text: string;
  category: string;
  difficulty?: "easy" | "medium" | "hard";
  subject?: SensitiveSubject;
};

export type SavedGame = { gameId: GameId; phase: string; state: unknown; timer?: SavedTimer };

/** `key` says which turn the time belongs to. `resume` is true if it was running when they left. */
export type SavedTimer = { key: string; timer: TimerState; resume: boolean };

export type NightSession = {
  version: number;
  players: Player[];
  scoreEvents: ScoreEvent[];
  usedPromptIds: Record<GameId, string[]>;
  customPrompts: Record<GameId, string[]>;
  /** `state` must never hold anything that would show a secret straight after a refresh. */
  currentGame: SavedGame | null;
  /** Unfinished rounds of other games. Opening one of those games carries on from there. */
  pausedGames: Partial<Record<GameId, SavedGame>>;
};

export type GameDefinition = {
  id: GameId;
  name: string;
  description: string;
  minPlayers: number;
  maxPlayers: number;
  estimatedMinutes: number;
  bestScreen: "phone" | "large" | "any";
  hasSecrets: boolean;
};
