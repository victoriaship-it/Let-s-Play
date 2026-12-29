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
  secretKey = "",
  compact = false,
  onSeen,
}: {
  children: ReactNode;
  /** Change this with the secret, so a new secret always starts hidden. */
  secretKey?: string;
  /** A shorter card, for screens that need room for other buttons. */
  compact?: boolean;
  /** Called each time the secret is hidden after being shown. */
  onSeen?: () => void;
}) {
  const [shownKey, setShownKey] = useState<string | null>(null);
  const visible = shownKey === secretKey;
  const [tapMode, setTapMode] = useState(false);
  const secretId = useId();

  const hide = () => {
    if (!visible) return;
    setShownKey(null);
    onSeen?.();
  };

  useEffect(() => {
    if (!visible) return;
    const hideNow = () => {
      setShownKey(null);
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
      setShownKey(secretKey);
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
      if (!event.repeat) setShownKey(secretKey);
    },
    onKeyUp: (event: React.KeyboardEvent) => {
      if (event.key === " ") hide();
    },
    onBlur: hide,
  };
  const tapHandlers = {
    onClick: () => (visible ? hide() : setShownKey(secretKey)),
    "aria-pressed": visible,
  };

  return (
    <div className={`grid ${compact ? "gap-2" : "gap-4"}`}>
      <div
        id={secretId}
        aria-live="polite"
        data-testid="secret"
        className={`grid place-items-center rounded-md border-2 border-dashed border-ink bg-surface text-center text-3xl font-black ${compact ? "min-h-28 p-3" : "min-h-64 p-6"}`}
      >
        {visible ? (
          children
        ) : (
          <span className="text-lg font-bold">Hidden. Cover your screen.</span>
        )}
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
            setShownKey(null);
            setTapMode(event.target.checked);
          }}
        />
        I can&apos;t hold, let me tap instead
      </label>
    </div>
  );
}
