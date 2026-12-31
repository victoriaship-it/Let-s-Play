import type { BoardModule } from "../board";
import { Play } from "./Play";
import { startAyo, type AyoState } from "./rules";

export const ayo: BoardModule<AyoState> = {
  definition: {
    id: "ayo",
    name: "Ayo",
    short: "Share the seeds and capture more.",
    minutes: 10,
    maxSeats: 2,
    rules: [
      "The bottom row belongs to the first player, and the top row to the second.",
      "Tap one of your holes. Its seeds drop one by one into the next holes.",
      "If your last seed makes 2 or 3 on the other side, you capture them. The holes just before it count too.",
      "If the other side is empty, you must play seeds into it.",
      "More than 24 seeds wins.",
    ],
  },
  start: (_, first) => startAyo(first),
  Play,
};
