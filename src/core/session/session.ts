import type { GameId, NightSession } from "../types";

export const SESSION_VERSION = 1;
export const STORAGE_KEY = "lets-play:night";

const emptyByGame = (): Record<GameId, string[]> => ({
  "powerpoint-party": [],
  "make-it-make-sense": [],
  impostor: [],
  charades: [],
  "debate-arena": [],
  "pitch-me": [],
  "family-meeting": [],
  "say-it-like": [],
});

export const createSession = (): NightSession => ({
  version: SESSION_VERSION,
  players: [],
  scoreEvents: [],
  usedPromptIds: emptyByGame(),
  customPrompts: emptyByGame(),
  currentGame: null,
});

/** Fills gaps in saved data. Add a step here whenever SESSION_VERSION goes up. */
export function migrateSession(saved: unknown): NightSession {
  const fresh = createSession();
  if (typeof saved !== "object" || saved === null) return fresh;
  const old = saved as Partial<NightSession>;
  return {
    version: SESSION_VERSION,
    players: Array.isArray(old.players) ? old.players : fresh.players,
    scoreEvents: Array.isArray(old.scoreEvents) ? old.scoreEvents : fresh.scoreEvents,
    usedPromptIds: { ...fresh.usedPromptIds, ...old.usedPromptIds },
    customPrompts: { ...fresh.customPrompts, ...old.customPrompts },
    currentGame: old.currentGame ?? null,
  };
}
