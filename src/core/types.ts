export type GameId = "powerpoint-party" | "impostor" | "charades" | "debate-arena";

export const GAME_IDS: readonly GameId[] = [
  "impostor",
  "powerpoint-party",
  "debate-arena",
  "charades",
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

export type NightSession = {
  version: number;
  players: Player[];
  scoreEvents: ScoreEvent[];
  usedPromptIds: Record<GameId, string[]>;
  customPrompts: Record<GameId, string[]>;
  /** `state` must never hold anything that would show a secret straight after a refresh. */
  currentGame: { gameId: GameId; phase: string; state: unknown } | null;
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
