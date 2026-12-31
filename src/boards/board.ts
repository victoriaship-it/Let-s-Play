import type { ComponentType } from "react";
import type { BoardId, Seat } from "@/core/types";

/** What every board game keeps, whatever else is on its table. */
export type Turned = {
  /** The seat whose turn it is. */
  turn: number;
  /** What just happened, for everybody to read. `{0}` is the name in seat 0, and so on. */
  note: string;
  /** The seat that won, or "draw". */
  winner: number | "draw" | null;
};

export type PlayProps<S extends Turned> = {
  seats: readonly Seat[];
  state: S;
  commit: (next: S) => void;
};

export type BoardDefinition = {
  id: BoardId;
  name: string;
  short: string;
  minutes: number;
  maxSeats: 2 | 4;
  /** A shorter version, for people who cannot sit for long. */
  quick?: { question: string; full: string; quick: string };
  rules: readonly string[];
};

export type BoardModule<S extends Turned> = {
  definition: BoardDefinition;
  start: (seats: number, first: number, quick: boolean) => S;
  Play: ComponentType<PlayProps<S>>;
};

/** Characters think for a moment, so you can follow. When there are several they hurry up. */
export const thinkingMs = (seats: readonly Seat[], ms: number) =>
  seats.filter((seat) => seat.bot).length > 1 ? ms * 0.6 : ms;

export const nextSeat = (turn: number, seats: number, by = 1) => (turn + by) % seats;

const FOR_YOU: Record<string, string> = {
  is: "are",
  has: "have",
  was: "were",
  needs: "need",
  misses: "miss",
  plays: "play",
  wins: "win",
};

/** Somebody playing alone is called "You", so the sentences about them have to agree. */
export const forYou = (text: string) =>
  text
    .replace(/\bYou (\w+)/g, (_, verb: string) => `You ${FOR_YOU[verb] ?? verb}`)
    .replace(/\bYou's\b/g, "Your")
    .replace(/(?<=[a-z0-9,] )You(r?)\b/g, "you$1");

export const withNames = (note: string, seats: readonly Seat[]) =>
  forYou(note.replace(/\{(\d)\}/g, (_, seat) => seats[Number(seat)]?.name ?? ""));

export const rollDie = (rng: () => number = Math.random) => 1 + Math.floor(rng() * 6);
