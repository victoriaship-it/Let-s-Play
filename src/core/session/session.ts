import { dressPlayers } from "../players/looks";
import type { GameId, NightSession, SavedGame } from "../types";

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
  pausedGames: {},
  tables: {},
  quietAuntie: false,
  soundOff: false,
});

/** Fills gaps in saved data. Add a step here whenever SESSION_VERSION goes up. */
export function migrateSession(saved: unknown): NightSession {
  const fresh = createSession();
  if (typeof saved !== "object" || saved === null) return fresh;
  const old = saved as Partial<NightSession>;
  return {
    version: SESSION_VERSION,
    players: Array.isArray(old.players) ? dressPlayers(old.players) : fresh.players,
    scoreEvents: Array.isArray(old.scoreEvents) ? old.scoreEvents : fresh.scoreEvents,
    usedPromptIds: { ...fresh.usedPromptIds, ...old.usedPromptIds },
    customPrompts: { ...fresh.customPrompts, ...old.customPrompts },
    currentGame: old.currentGame ?? null,
    pausedGames: old.pausedGames ?? {},
    tables: old.tables ?? {},
    quietAuntie: old.quietAuntie ?? false,
    soundOff: old.soundOff ?? false,
  };
}

/** Moves on to another game. The one on screen is kept if it is not finished. */
export function switchGame(
  { currentGame, pausedGames }: Pick<NightSession, "currentGame" | "pausedGames">,
  next: SavedGame,
): Pick<NightSession, "currentGame" | "pausedGames"> {
  const paused = { ...pausedGames };
  const unfinished = currentGame && currentGame.state !== null && currentGame.phase !== "result";
  if (unfinished) paused[currentGame.gameId] = currentGame;
  delete paused[next.gameId];
  return { currentGame: next, pausedGames: paused };
}
