"use client";

import { activePlayers } from "@/core/players/players";
import { useNight, useNightReady } from "@/core/session/store";

export function BigGroupTip({ tip }: { tip: string }) {
  const ready = useNightReady();
  const count = activePlayers(useNight((s) => s.players)).length;
  if (!ready || count < 10) return null;
  return <p className="rounded-2xl border-2 border-ink p-4 font-bold">{tip}</p>;
}
