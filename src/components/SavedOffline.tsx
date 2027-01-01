"use client";

import { useEffect } from "react";
import { create } from "zustand";

type Progress = "unknown" | "cannot" | "saving" | "games" | "everything";

const useProgress = create<Progress>(() => "unknown");

/** Saves the voices and photos in the background, from any page. Draws nothing. */
export function SaveOffline() {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") return;
    const workers = navigator.serviceWorker;
    if (!workers) {
      // The browsers inside some chat apps can't save a site.
      useProgress.setState("cannot", true);
      return;
    }
    useProgress.setState("saving", true);
    // Not `controller`: after a forced refresh there is none, although everything is saved.
    const ask = () => void workers.ready.then((r) => r.active?.postMessage({ type: "save" }));
    // Private windows can refuse without saying so.
    const check = setTimeout(async () => {
      const found = await workers.getRegistration().catch(() => undefined);
      if (!found) useProgress.setState("cannot", true);
    }, 15_000);
    const hear = ({ data }: MessageEvent) => {
      if (data?.type === "saved")
        useProgress.setState(data.saved < data.all ? "games" : "everything", true);
    };
    workers.addEventListener("message", hear);
    workers.addEventListener("controllerchange", ask);
    window.addEventListener("online", ask);
    workers.startMessages();
    ask();
    return () => {
      clearTimeout(check);
      workers.removeEventListener("message", hear);
      workers.removeEventListener("controllerchange", ask);
      window.removeEventListener("online", ask);
    };
  }, []);
  return null;
}

const WORDS: Record<Exclude<Progress, "unknown">, string> = {
  cannot: "To play without internet, open this site in Chrome or Safari.",
  saving: "Saving the games for when there is no internet. Keep this page open.",
  games: "The games are saved. Keep this page open for the pictures and voices.",
  everything: "Everything is saved. You can play without internet.",
};

export function SavedOffline() {
  const progress = useProgress();
  return (
    <p role="status" className="min-h-[2lh] pt-4 text-sm sm:text-base">
      {progress !== "unknown" && WORDS[progress]}
    </p>
  );
}
