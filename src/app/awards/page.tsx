import type { Metadata } from "next";
import { AwardsScreen } from "./AwardsScreen";

export const metadata: Metadata = { title: "Awards" };

export default function AwardsPage() {
  return <AwardsScreen />;
}
