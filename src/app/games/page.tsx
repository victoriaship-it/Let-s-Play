import type { Metadata } from "next";
import { GameLibrary } from "./GameLibrary";

export const metadata: Metadata = { title: "Games" };

export default function GamesPage() {
  return <GameLibrary />;
}
