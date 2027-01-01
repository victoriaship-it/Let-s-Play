"use client";

import { useEffect, useState, type ComponentProps } from "react";
import { Button } from "./Button";

/**
 * A button that can't be pressed in the first moment it is on the screen. It is for a button that
 * appears where somebody was just tapping, so a double tap never shows the next person's secret or
 * skips a screen. It looks the same the whole time.
 */
export function SlowButton({
  waitMs = 600,
  disabled,
  className = "",
  ...props
}: ComponentProps<typeof Button> & { waitMs?: number }) {
  const [waiting, setWaiting] = useState(true);
  useEffect(() => {
    const timer = setTimeout(() => setWaiting(false), waitMs);
    return () => clearTimeout(timer);
  }, [waitMs]);
  return (
    <Button
      disabled={disabled || waiting}
      className={`${disabled ? "" : "disabled:cursor-pointer disabled:opacity-100"} ${className}`}
      {...props}
    />
  );
}
