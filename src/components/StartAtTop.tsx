"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** During a game, each new step opens at the top, even if the last one was scrolled down. */
export function StartAtTop({ step }: { step: string }) {
  const playing = usePathname().endsWith("/play");
  useEffect(() => {
    if (playing) window.scrollTo(0, 0);
  }, [playing, step]);
  return null;
}
