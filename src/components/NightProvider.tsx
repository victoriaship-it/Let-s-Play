"use client";

import { useEffect, type ReactNode } from "react";
import { useNight, useStorageBlocked } from "@/core/session/store";

export function NightProvider({ children }: { children: ReactNode }) {
  const blocked = useStorageBlocked();
  useEffect(() => {
    void useNight.persist.rehydrate();
  }, []);

  return (
    <>
      {blocked && (
        <p role="alert" className="bg-ink px-4 py-3 text-center text-paper">
          This browser won&apos;t save the night. You can still play, but
          don&apos;t refresh or close this page.
        </p>
      )}
      {children}
    </>
  );
}
