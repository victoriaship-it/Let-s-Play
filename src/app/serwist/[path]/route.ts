import { randomUUID } from "node:crypto";
import { createSerwistRoute } from "@serwist/turbopack";
import { GAME_IDS } from "@/core/types";

// Every page is saved on the first visit, so all the games open without internet.
// Add new pages here. A new revision per build makes devices fetch the new version.
const revision = randomUUID();
const pages = [
  "/",
  "/players",
  "/games",
  "/leaderboard",
  "/awards",
  "/~offline",
  ...GAME_IDS.flatMap((id) => [`/games/${id}`, `/games/${id}/play`]),
];

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } =
  createSerwistRoute({
    swSrc: "src/app/sw.ts",
    additionalPrecacheEntries: pages.map((url) => ({ url, revision })),
    useNativeEsbuild: false,
  });
