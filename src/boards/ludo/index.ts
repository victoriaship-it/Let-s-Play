import type { BoardModule } from "../board";
import { Play } from "./Play";
import { startLudo, type LudoState } from "./rules";

export const ludo: BoardModule<LudoState> = {
  definition: {
    id: "ludo",
    name: "Ludo",
    short: "Race your four pieces home.",
    minutes: 25,
    maxSeats: 4,
    quick: { question: "Pieces each", full: "4 pieces", quick: "2 pieces, quicker" },
    rules: [
      "Roll two dice. A 6 on either one brings a piece out of your corner.",
      "Each number is its own move. Tap the number, then the piece that should take it.",
      "Go round the board, then up your own colour to the middle.",
      "Land on somebody and they go back to the start. Stars are safe.",
      "Two sixes, a catch or a piece home gives you one more roll.",
      "You need the exact number to finish. All your pieces home wins.",
    ],
  },
  start: startLudo,
  Play,
};
