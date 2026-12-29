"use client";

import { useEffect, type ReactNode } from "react";
import { STORAGE_KEY } from "@/core/session/session";
import { useNight, useStorageBlocked } from "@/core/session/store";

export function NightProvider({ children }: { children: ReactNode }) {
  const blocked = useStorageBlocked();
  useEffect(() => {
    void useNight.persist.rehydrate();
    // Fires when another tab saves. Taking its version stops two tabs from wiping each other's points.
    const onOtherTab = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY && event.newValue) void useNight.persist.rehydrate();
    };
    window.addEventListener("storage", onOtherTab);
    return () => window.removeEventListener("storage", onOtherTab);
  }, []);

  return (
    <>
      {blocked && (
        <p role="alert" className="bg-ink px-4 py-3 text-center text-paper">
          This browser won&apos;t save the night. You can still play, but don&apos;t refresh or
          close this page.
        </p>
      )}
      {children}
    </>
  );
}
