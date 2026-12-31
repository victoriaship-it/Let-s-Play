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

/** Games on a board or with cards. They have their own table, and do not count for the night. */
export type BoardId = "ludo" | "snakes-and-ladders" | "ayo" | "last-card";
export const BOARD_IDS: readonly BoardId[] = ["ludo", "snakes-and-ladders", "ayo", "last-card"];

/** Somebody at the table. A character that plays by itself is a bot. */
export type Seat = { name: string; look: Look; bot: boolean };
export type Table = {
  seats: Seat[];
  /** Games won by each seat, for as long as they stay at the table. */
  wins: number[];
  quick: boolean;
  state: unknown;
};

/** The faces a player can choose. They are drawn in src/components/art/Person.tsx. */
export type Face =
  | "tolu"
  | "bayo"
  | "chidinma"
  | "sola"
  | "emeka"
  | "halima"
  | "kunle"
  | "ngozi"
  | "musa"
  | "kemi"
  | "dayo"
  | "mama";
/** Clothes a player can choose, so that two people with the same face still look different. */
export type Outfit = "coral" | "sun" | "aqua" | "plum";
export type Look = { face: Face; outfit: Outfit };

export type Player = { id: string; name: string; active: boolean; look?: Look };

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
  /** Board games that are open. */
  tables: Partial<Record<BoardId, Table>>;
  /** Auntie has been asked to rest. */
  quietAuntie: boolean;
  /** Game sounds are off. The how-to-play videos have their own button. */
  soundOff: boolean;
};

export type GameDefinition = {
  id: GameId;
  name: string;
  description: string;
  /** One short line for the games page. */
  short: string;
  minPlayers: number;
  maxPlayers: number;
  estimatedMinutes: number;
  bestScreen: "phone" | "large" | "any";
  hasSecrets: boolean;
};
