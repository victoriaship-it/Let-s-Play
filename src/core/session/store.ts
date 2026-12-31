"use client";

import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { drawPrompt, type PromptFilter } from "../content/prompts";
import {
  addNumberedPlayers,
  addPlayer,
  changeLook,
  removePlayer,
  renamePlayer,
  type NameProblem,
} from "../players/players";
import { correctScore, createScoreEvents, undoLast, type Award } from "../scoring/scoring";
import type { BoardId, GameId, Look, NightSession, Prompt, SavedTimer, Table } from "../types";
import { createSession, migrateSession, SESSION_VERSION, STORAGE_KEY, switchGame } from "./session";
import { createSafeStorage } from "./storage";

type NightStore = NightSession & {
  addPlayer: (name: string) => NameProblem | null;
  renamePlayer: (id: string, name: string) => NameProblem | null;
  changeLook: (id: string, look: Look) => void;
  removePlayer: (id: string) => void;
  addNumberedPlayers: (total: number) => void;
  awardPoints: (awards: Award[], gameId: GameId) => void;
  correctScore: (playerId: string, newTotal: number) => void;
  undoLastScore: () => void;
  drawPrompt: (gameId: GameId, prompts: readonly Prompt[], filter?: PromptFilter) => Prompt | null;
  setCustomPrompts: (gameId: GameId, prompts: string[]) => void;
  setCurrentGame: (game: NightSession["currentGame"]) => void;
  /** Goes back to an unfinished round of this game, if there is one. */
  resumeGame: (gameId: GameId) => void;
  saveTimer: (timer: SavedTimer) => void;
  /** Saves a board game after every move. Null leaves the table. */
  setTable: (id: BoardId, table: Table | null) => void;
  setQuietAuntie: (quietAuntie: boolean) => void;
  setSoundOff: (soundOff: boolean) => void;
  startNewNight: (keepPlayers: boolean) => void;
};

/** True once the browser has refused to save. Kept outside the saved night. */
export const useStorageBlocked = create(() => false);

export const useNight = create<NightStore>()(
  persist(
    (set, get) => ({
      ...createSession(),

      addPlayer: (name) => {
        const { players, problem } = addPlayer(get().players, name);
        if (!problem) set({ players });
        return problem;
      },
      renamePlayer: (id, name) => {
        const { players, problem } = renamePlayer(get().players, id, name);
        if (!problem) set({ players });
        return problem;
      },
      changeLook: (id, look) => set((s) => ({ players: changeLook(s.players, id, look) })),
      removePlayer: (id) => set((s) => ({ players: removePlayer(s.players, id) })),
      addNumberedPlayers: (total) =>
        set((s) => ({ players: addNumberedPlayers(s.players, total) })),

      awardPoints: (awards, gameId) =>
        set((s) => ({ scoreEvents: [...s.scoreEvents, ...createScoreEvents(awards, gameId)] })),
      correctScore: (playerId, newTotal) =>
        set((s) => ({ scoreEvents: correctScore(s.scoreEvents, playerId, newTotal) })),
      undoLastScore: () => set((s) => ({ scoreEvents: undoLast(s.scoreEvents) })),

      drawPrompt: (gameId, prompts, filter) => {
        const drawn = drawPrompt(prompts, get().usedPromptIds[gameId], filter);
        if (!drawn) return null;
        set((s) => ({ usedPromptIds: { ...s.usedPromptIds, [gameId]: drawn.usedIds } }));
        return drawn.prompt;
      },
      setCustomPrompts: (gameId, prompts) =>
        set((s) => ({ customPrompts: { ...s.customPrompts, [gameId]: prompts } })),
      setCurrentGame: (game) =>
        set((s) => {
          if (!game) return { currentGame: null };
          if (s.currentGame?.gameId !== game.gameId) return switchGame(s, game);
          return { currentGame: { ...game, timer: s.currentGame.timer } };
        }),
      resumeGame: (gameId) =>
        set((s) => {
          const paused = s.pausedGames[gameId];
          return paused && s.currentGame?.gameId !== gameId ? switchGame(s, paused) : s;
        }),
      saveTimer: (timer) =>
        set((s) =>
          s.currentGame && timer.key.startsWith(`${s.currentGame.gameId}:`)
            ? { currentGame: { ...s.currentGame, timer } }
            : s,
        ),

      setTable: (id, table) => set((s) => ({ tables: { ...s.tables, [id]: table ?? undefined } })),

      setQuietAuntie: (quietAuntie) => set({ quietAuntie }),
      setSoundOff: (soundOff) => set({ soundOff }),

      startNewNight: (keepPlayers) =>
        set((s) => ({
          ...createSession(),
          customPrompts: s.customPrompts,
          quietAuntie: s.quietAuntie,
          soundOff: s.soundOff,
          // The same group should not get last night's topics and slides again.
          usedPromptIds: Object.fromEntries(
            Object.entries(s.usedPromptIds).map(([id, used]) => [
              id,
              used.filter((promptId) => !promptId.startsWith("custom:")),
            ]),
          ) as NightSession["usedPromptIds"],
          players: keepPlayers ? s.players.filter((p) => p.active) : [],
        })),
    }),
    {
      name: STORAGE_KEY,
      version: SESSION_VERSION,
      storage: createJSONStorage(() =>
        createSafeStorage(
          () => window.localStorage,
          () => useStorageBlocked.setState(true, true),
        ),
      ),
      migrate: (saved) => migrateSession(saved),
      merge: (saved, current) => (saved ? { ...current, ...migrateSession(saved) } : current),
      partialize: ({
        version,
        players,
        scoreEvents,
        usedPromptIds,
        customPrompts,
        currentGame,
        pausedGames,
        tables,
        quietAuntie,
        soundOff,
      }): NightSession => ({
        version,
        players,
        scoreEvents,
        usedPromptIds,
        customPrompts,
        currentGame,
        pausedGames,
        tables,
        quietAuntie,
        soundOff,
      }),
      // Loaded by NightProvider after the first render, so server and browser markup match.
      skipHydration: true,
    },
  ),
);

/** False until the saved night has loaded. Screens wait for it before showing names or scores. */
export const useNightReady = () =>
  useSyncExternalStore(
    (notify) => useNight.persist.onFinishHydration(notify),
    () => useNight.persist.hasHydrated(),
    () => false,
  );
