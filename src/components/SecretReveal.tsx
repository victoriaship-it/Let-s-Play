"use client";

import { useEffect, useId, useState, type ReactNode } from "react";
import { Button } from "./Button";

/**
 * Shows a secret only while the button (or space bar) is held, with a tap option for
 * people who cannot hold. The secret is not in the page at all while hidden, and it
 * hides whenever the page loses focus. Visibility is never saved, so a refresh hides it.
 */
export function SecretReveal({
  children,
  onSeen,
}: {
  children: ReactNode;
  /** Called each time the secret is hidden after being shown. */
  onSeen?: () => void;
}) {
  const [visible, setVisible] = useState(false);
  const [tapMode, setTapMode] = useState(false);
  const secretId = useId();

  const hide = () => {
    if (!visible) return;
    setVisible(false);
    onSeen?.();
  };

  useEffect(() => {
    if (!visible) return;
    const hideNow = () => {
      setVisible(false);
      onSeen?.();
    };
    window.addEventListener("blur", hideNow);
    window.addEventListener("pagehide", hideNow);
    document.addEventListener("visibilitychange", hideNow);
    return () => {
      window.removeEventListener("blur", hideNow);
      window.removeEventListener("pagehide", hideNow);
      document.removeEventListener("visibilitychange", hideNow);
    };
  }, [visible, onSeen]);

  const holdHandlers = {
    onPointerDown: (event: React.PointerEvent) => {
      if (event.button !== 0) return;
      setVisible(true);
      try {
        // Keeps the hold alive if a long secret pushes the button away from the pointer.
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        // The touch has already ended. The release event still hides the secret.
      }
    },
    onPointerUp: hide,
    onPointerLeave: hide,
    onPointerCancel: hide,
    onKeyDown: (event: React.KeyboardEvent) => {
      if (event.key !== " ") return;
      event.preventDefault();
      if (!event.repeat) setVisible(true);
    },
    onKeyUp: (event: React.KeyboardEvent) => {
      if (event.key === " ") hide();
    },
    onBlur: hide,
  };
  const tapHandlers = {
    onClick: () => (visible ? hide() : setVisible(true)),
    "aria-pressed": visible,
  };

  return (
    <div className="grid gap-4">
      <div
        id={secretId}
        aria-live="polite"
        data-testid="secret"
        className="grid min-h-64 place-items-center rounded-3xl border-2 border-dashed border-ink bg-surface p-6 text-center text-3xl font-black"
      >
        {visible ? children : <span className="text-lg font-bold">Hidden. Cover your screen.</span>}
      </div>
      <Button
        variant="accent"
        aria-controls={secretId}
        className="min-h-20 touch-none text-xl select-none"
        onContextMenu={(event) => event.preventDefault()}
        {...(tapMode ? tapHandlers : holdHandlers)}
      >
        {tapMode ? (visible ? "Tap to hide" : "Tap to show") : "Hold to reveal"}
      </Button>
      <label className="flex min-h-11 items-center justify-center gap-2">
        <input
          type="checkbox"
          className="size-5"
          checked={tapMode}
          onChange={(event) => {
            setVisible(false);
            setTapMode(event.target.checked);
          }}
        />
        I can&apos;t hold, let me tap instead
      </label>
    </div>
  );
}
