import type { Metadata } from "next";
import { PlayersScreen } from "./PlayersScreen";

export const metadata: Metadata = { title: "Players" };

export default function PlayersPage() {
  return <PlayersScreen />;
}
