import type { Metadata } from "next";
import { LeaderboardScreen } from "./LeaderboardScreen";

export const metadata: Metadata = { title: "Scores" };

export default function LeaderboardPage() {
  return <LeaderboardScreen />;
}
