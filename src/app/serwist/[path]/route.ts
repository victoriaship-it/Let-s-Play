import { randomUUID } from "node:crypto";
import { createSerwistRoute } from "@serwist/turbopack";
import { BOARD_IDS, GAME_IDS } from "@/core/types";

// Every page is saved on the first visit, so all the games open without internet.
// The product photos in public/ are saved too, without being listed. Add new pages here. A new
// revision per build makes devices fetch the new version.
const revision = randomUUID();
const pages = [
  "/",
  "/players",
  "/games",
  "/leaderboard",
  "/awards",
  "/privacy",
  "/terms",
  "/faq",
  "/credits",
  "/~offline",
  ...[...GAME_IDS, ...BOARD_IDS].map((id) => `/games/${id}/play`),
];

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute(
  {
    swSrc: "src/app/sw.ts",
    additionalPrecacheEntries: pages.map((url) => ({ url, revision })),
    useNativeEsbuild: false,
  },
);
