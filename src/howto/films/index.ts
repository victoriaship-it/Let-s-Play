import type { GameId } from "@/core/types";
import type { Film } from "../kit";
import { charades } from "./charades";
import { debate } from "./debate";
import { impostor } from "./impostor";
import { makeSense, powerpoint } from "./slides";
import { familyMeeting, pitchMe, sayItLike } from "./turns";

export const FILMS: Record<GameId, Film> = {
  impostor,
  "powerpoint-party": powerpoint,
  "make-it-make-sense": makeSense,
  "debate-arena": debate,
  charades,
  "pitch-me": pitchMe,
  "family-meeting": familyMeeting,
  "say-it-like": sayItLike,
};
