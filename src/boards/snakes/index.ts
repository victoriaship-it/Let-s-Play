import type { BoardModule } from "../board";
import { Play } from "./Play";
import { startSnakes, type SnakesState } from "./rules";

export const snakes: BoardModule<SnakesState> = {
  definition: {
    id: "snakes-and-ladders",
    name: "Snakes and Ladders",
    short: "Climb up. Pray you miss the snakes.",
    minutes: 10,
    maxSeats: 4,
    rules: [
      "Roll the dice and move that many squares.",
      "Stop at the bottom of a ladder and you climb up.",
      "Stop on a snake's head and you slide down.",
      "A 6 gives you one more roll.",
      "You need the exact number to land on 100. The first person there wins.",
    ],
  },
  start: startSnakes,
  Play,
};
