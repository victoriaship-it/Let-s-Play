import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BOARD_GAMES } from "@/boards/registry";
import { BOARD_IDS, GAME_IDS } from "@/core/types";
import { games } from "@/games/registry";
import { FILMS } from "@/howto/films";
import { secondsFor } from "@/howto/kit";
import { VOICE } from "@/howto/sound";

describe("how-to-play videos", () => {
  it.each(GAME_IDS)("%s has a full video that matches the game", (id) => {
    const film = FILMS[id];
    const { definition } = games.find((game) => game.definition.id === id)!;
    const captions = film.map((scene) => scene.say);
    expect(film.length).toBeGreaterThanOrEqual(6);
    expect(new Set(captions).size).toBe(captions.length);
    expect(captions[0]).toContain(`at least ${definition.minPlayers} people`);
    expect(captions.join(" ")).toMatch(/\d points?/);
    // Captions have room for about this much on a small phone.
    for (const caption of captions) expect(caption.length).toBeLessThanOrEqual(175);
  });

  it.each(GAME_IDS)("%s is read aloud exactly as it is written", (id) => {
    const { definition } = games.find((game) => game.definition.id === id)!;
    const opening = `${definition.name}. ${definition.description}`;
    expect(VOICE[id]?.map((line) => line.say)).toEqual([opening, ...FILMS[id].map((s) => s.say)]);
    expect(existsSync(`public/voice/${id}.mp3`)).toBe(true);
  });

  it.each(BOARD_IDS)("%s has a full video, and a voice only if it says the same words", (id) => {
    const captions = FILMS[id].map((scene) => scene.say);
    const { name, short, maxSeats } = BOARD_GAMES[id];
    expect(captions.length).toBeGreaterThanOrEqual(6);
    expect(new Set(captions).size).toBe(captions.length);
    expect(captions[0]).toContain(maxSeats === 2 ? "two people" : `Up to ${maxSeats} people`);
    for (const caption of captions) expect(caption.length).toBeLessThanOrEqual(175);
    if (VOICE[id]) {
      expect(VOICE[id].map((line) => line.say)).toEqual([`${name}. ${short}`, ...captions]);
      expect(existsSync(`public/voice/${id}.mp3`)).toBe(true);
    }
  });

  it("leaves enough time to read, and stays under two minutes", () => {
    for (const film of Object.values(FILMS)) {
      const total = film.reduce((sum, scene) => sum + secondsFor(scene.say), 0);
      expect(total).toBeGreaterThan(45);
      expect(total).toBeLessThan(120);
    }
  });
});
