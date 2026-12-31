import type { BoardId, GameId } from "@/core/types";
import type { Film } from "../kit";
import { ayo } from "./ayo";
import { charades } from "./charades";
import { debate } from "./debate";
import { impostor } from "./impostor";
import { lastCard } from "./lastCard";
import { ludo } from "./ludo";
import { makeSense, powerpoint } from "./slides";
import { snakes } from "./snakes";
import { familyMeeting, pitchMe, sayItLike } from "./turns";

export const FILMS: Record<GameId | BoardId, Film> = {
  impostor,
  "powerpoint-party": powerpoint,
  "make-it-make-sense": makeSense,
  "debate-arena": debate,
  charades,
  "pitch-me": pitchMe,
  "family-meeting": familyMeeting,
  "say-it-like": sayItLike,
  ludo,
  "snakes-and-ladders": snakes,
  ayo,
  "last-card": lastCard,
};
