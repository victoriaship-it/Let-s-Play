"use client";

import { useEffect } from "react";
import { prepareSound } from "@/core/sound";

/**
 * While a game is open, the screen stays on and the time-up buzzer is ready. Phones let go of the
 * screen when the page is hidden, and may refuse until somebody taps, so it asks again each time.
 */
export function GameDevice() {
  useEffect(() => {
    let lock: WakeLockSentinel | undefined;
    let asking = false;
    let left = false;

    const stayAwake = async () => {
      if (asking || document.visibilityState !== "visible" || (lock && !lock.released)) return;
      asking = true;
      try {
        lock = await navigator.wakeLock.request("screen");
        if (left) void lock.release();
      } catch {
        // An old browser, or a phone saving its battery. The game works the same.
      }
      asking = false;
    };
    const onTap = () => {
      prepareSound();
      void stayAwake();
    };

    void stayAwake();
    document.addEventListener("visibilitychange", stayAwake);
    window.addEventListener("click", onTap);
    window.addEventListener("keydown", onTap);
    return () => {
      left = true;
      void lock?.release();
      document.removeEventListener("visibilitychange", stayAwake);
      window.removeEventListener("click", onTap);
      window.removeEventListener("keydown", onTap);
    };
  }, []);
  return null;
}
