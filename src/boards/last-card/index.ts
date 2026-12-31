import type { BoardModule } from "../board";
import { Play } from "./Play";
import { startLastCard, type LastCardState } from "./rules";

export const lastCard: BoardModule<LastCardState> = {
  definition: {
    id: "last-card",
    name: "Last Card",
    short: "Match the card. Finish first.",
    minutes: 10,
    maxSeats: 4,
    rules: [
      "Play a card with the same shape or the same number as the one on the table.",
      "Nothing to play? Go to market and pick one.",
      "1 is Hold on: play again. 8 is Suspension: the next person misses a turn.",
      "2 is Pick two and 5 is Pick three. Answer with the same number to pass it on.",
      "14 is General market: everybody else picks one.",
      "20 is I need: ask for any shape.",
      "One card left? Tap Last card in time, or you pick two. No cards left wins.",
    ],
  },
  start: (seats, first) => startLastCard(seats, first),
  Play,
};
