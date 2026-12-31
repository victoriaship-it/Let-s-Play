import type { BoardId } from "@/core/types";
import { ayo } from "./ayo";
import type { BoardDefinition, BoardModule } from "./board";
import { lastCard } from "./last-card";
import { ludo } from "./ludo";
import { snakes } from "./snakes";

export const BOARD_GAMES: Record<BoardId, BoardDefinition> = {
  ludo: ludo.definition,
  "snakes-and-ladders": snakes.definition,
  ayo: ayo.definition,
  "last-card": lastCard.definition,
};

// Each game only ever gets back a state it made itself, so the table can treat them all the same.
export const BOARD_MODULES = {
  ludo,
  "snakes-and-ladders": snakes,
  ayo,
  "last-card": lastCard,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
} as Record<BoardId, BoardModule<any>>;
